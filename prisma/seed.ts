import bcrypt from "bcryptjs";
import { addDays, startOfDay } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { noteHeld } from "../src/lib/guard";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { sitLine } from "../src/lib/sits";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

const EXPECTED = "Sat 25 of 30. Worry change -3.";

async function main() {
  if (sitLine(30, 25, 8, 5) !== EXPECTED) {
    throw new Error(`Line formula drifted: ${sitLine(30, 25, 8, 5)}`);
  }
  if (sitLine(20, 20, 4, 6) !== "Sat 20 of 20. Worry change 2.") {
    throw new Error("A positive change must not add a plus sign.");
  }
  if (sitLine(15, 10, 3, 3) !== "Sat 10 of 15. Worry change 0.") {
    throw new Error("A zero change must read Worry change 0.");
  }
  if (!EXPECTED.includes("-3")) {
    throw new Error("A negative change must keep the minus sign.");
  }

  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.sit.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = await Promise.all(PERMISSIONS.map((item) => prisma.permission.create({ data: item })));
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Sit Timer install, including role permissions, account deletion, and the sitEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Hall desk. Edit sits, run SIT_CHANGE, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal desk. Store your own planned minutes, minutes sat, and two worry marks.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = staffPerms.map((row) => row.permission.key);
  if (staffKeys.includes("users.delete") || staffKeys.includes("roles.write")) {
    throw new Error("Staff must not receive users.delete or roles.write.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@sittimer.test",
      passwordHash: adminHash,
      name: "Helen Voss",
      phone: "0118 000 210",
      address: "8 Gray Court, Reading",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@sittimer.test",
      passwordHash: staffHash,
      name: "Omar Shah",
      phone: "0118 000 214",
      address: "4 Clock Lane, Reading",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@sittimer.test",
      passwordHash: userHash,
      name: "June Pell",
      phone: "0118 000 218",
      address: "19 Desk Row, Reading",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Sit Timer" },
      { key: "supportEmail", value: "hello@sittimer.test" },
      { key: "deskName", value: "Exam-gray desk" },
      { key: "sitEnabled", value: "true" },
    ],
  });

  const today = startOfDay(new Date());
  const quietNote = "Sat at the gray desk and watched the round clock. The hall stayed quiet.";
  const bookletNote = "Finished a reading list and closed the booklet.";
  const corridorNote = "Heard the corridor and stayed for the rest of the block.";
  for (const note of [quietNote, bookletNote, corridorNote]) {
    if (noteHeld(note)) throw new Error("Seed notes must stay ordinary.");
  }

  const primary = await prisma.sit.create({
    data: {
      userId: member.id,
      planned: 30,
      sat: 25,
      worryBefore: 8,
      worryAfter: 5,
      note: quietNote,
      filedLine: "",
      satOn: today,
    },
  });
  const risen = await prisma.sit.create({
    data: {
      userId: member.id,
      planned: 20,
      sat: 20,
      worryBefore: 4,
      worryAfter: 6,
      note: bookletNote,
      filedLine: "",
      satOn: addDays(today, -1),
    },
  });
  const level = await prisma.sit.create({
    data: {
      userId: member.id,
      planned: 15,
      sat: 10,
      worryBefore: 3,
      worryAfter: 3,
      note: corridorNote,
      filedLine: "",
      satOn: addDays(today, -3),
    },
  });

  await prisma.job.createMany({
    data: [primary.id, risen.id, level.id].map((sitId) => ({
      type: "SIT_CHANGE",
      payload: JSON.stringify({ sitId }),
      status: "pending",
      createdById: admin.id,
    })),
  });
  await processDueJobs();

  const filed = await prisma.sit.findUnique({ where: { id: primary.id } });
  const risenFiled = await prisma.sit.findUnique({ where: { id: risen.id } });
  const levelFiled = await prisma.sit.findUnique({ where: { id: level.id } });
  if (!filed || filed.planned !== 30 || filed.sat !== 25 || filed.worryBefore !== 8 || filed.worryAfter !== 5) {
    throw new Error("Seed sit numbers drifted.");
  }
  if (filed.filedLine !== EXPECTED) {
    throw new Error(`Seed sit filed "${filed.filedLine}"`);
  }
  if (filed.filedLine.split("Worry change ")[1] !== "-3.") {
    throw new Error("The minus sign was dropped from the seed sentence.");
  }
  if (risenFiled?.filedLine !== "Sat 20 of 20. Worry change 2.") {
    throw new Error("Positive change filed the wrong sentence.");
  }
  if (levelFiled?.filedLine !== "Sat 10 of 15. Worry change 0.") {
    throw new Error("Zero change filed the wrong sentence.");
  }

  const notes = await prisma.sit.findMany({ select: { note: true } });
  if (notes.some((row) => noteHeld(row.note))) {
    throw new Error("Seed stored a note that should have been held.");
  }

  const flag = await prisma.setting.findUnique({ where: { key: "sitEnabled" } });
  if (flag?.value !== "true") throw new Error("sitEnabled must be true.");

  const job = await prisma.job.findFirst({
    where: { type: "SIT_CHANGE", status: "completed", payload: { contains: primary.id } },
  });
  if (!job?.result.includes(EXPECTED)) {
    throw new Error("SIT_CHANGE did not file the seed sentence.");
  }

  await prisma.blogPost.create({
    data: {
      slug: "gray-desk-round-clock",
      title: "The gray desk and the round clock",
      excerpt: "Sit Timer is a laminate-gray desk and a clock face, not a countdown hidden in a tab.",
      authorName: "Helen Voss",
      published: true,
      content: article([
        "The desk in an exam hall is a particular gray. It is cool, slightly warm under paper, and marked with a thin metal edge. Sit Timer uses that surface on purpose. The page is the desk. The card is the paper. The clock is round.",
        "A round clock can be read with a glance. Twelve, three, six, and nine are enough. The brass hand points at the minutes you sat. The outer ring fills with the minutes you planned. A plan of 30 fills half the face. Twenty-five minutes sat puts the hand on the 5.",
        "The clock does not start itself and it does not decide a worry mark. It is a picture of numbers you already wrote. If a sit runs past one hour, the face wraps and the caption keeps the full count. The filed sentence uses the full numbers.",
        "Light mode is the daytime hall. Dark mode is the same desk after the lights drop. The toggle stays in the browser. Neither theme changes the arithmetic.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "planned-minutes-and-minutes-sat",
      title: "Planned minutes and minutes sat",
      excerpt: "A sit stores the block you intended and the minutes you actually stayed.",
      authorName: "Helen Voss",
      published: true,
      content: article([
        "Planned minutes are the block you set before you sit. Minutes sat are what the chair actually held. They are allowed to differ. Sitting 25 of a planned 30 is a complete row.",
        "The sentence puts the sat minutes first: Sat 25 of 30. The word of is doing ordinary work. It is not a grade and it is not a percentage, though you can see the gap yourself.",
        "Both counts are whole numbers. Planned minutes run from 1 to 240. Minutes sat run from 0 to 240. You can sit longer than you planned. The sentence still reads Sat, then the sat count, then of, then the plan.",
        "The CSV keeps both counts and leaves the sentence on the desk. If you want the words, open the card. If you want the numbers, download the file.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "worry-change-keeps-the-minus",
      title: "Worry change keeps the minus",
      excerpt: "Worry after minus worry before. A negative result is written with the minus sign.",
      authorName: "Omar Shah",
      published: true,
      content: article([
        "Worry before and worry after are whole numbers from 0 to 10. You choose them. Sit Timer subtracts: after minus before. That difference is the worry change.",
        "The worked example is before 8 and after 5. The change is -3. The filed line is Sat 25 of 30. Worry change -3. The minus sign stays. The job does not rewrite it as a word and it does not take the absolute value.",
        "A sit that moves from 4 to 6 files Worry change 2. with no plus sign. A sit that stays at 3 files Worry change 0. Only a negative result carries a sign.",
        "The number is not a diagnosis and it is not advice. A lower after mark is a lower number. Sit Timer does not tell you what the change means beyond that subtraction.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "four-columns-in-the-csv",
      title: "Four columns in the CSV",
      excerpt: "The download is planned, sat, before, and after. Notes and sentences stay on the desk.",
      authorName: "Omar Shah",
      published: true,
      content: article([
        "People ask for a spreadsheet of the month. Sit Timer gives them four columns: planned, sat, before, after. The header row is those words and nothing else.",
        "The optional note is not in the file. The filed sentence is not in the file. A name is not in the file. A member download contains that person’s rows. Staff and admin can download every sit, still with the same four columns.",
        "The office copy is wider only in the number of rows. If you need the sentence, open the card. The clock and the line are still there.",
        "There is no checkout attached to the file and no mail sent when you download it. The browser saves sittimer-minutes.csv from this install.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "when-the-job-skips",
      title: "When the job skips",
      excerpt: "sitEnabled lets SIT_CHANGE write the sentence or record a skip without erasing one.",
      authorName: "Helen Voss",
      published: false,
      content: article([
        "Every saved sit queues a job named SIT_CHANGE. The office button and npm run jobs drain the same queue. The job reads planned minutes, minutes sat, worry before, and worry after.",
        "If sitEnabled is on, the job writes one sentence and can leave an in-app notice when the sentence is new. If the flag is off, the job records a skip. It does not write a sentence and it does not clear a sentence that is already on the card.",
        "Changing any of the four numbers clears the filed line and queues the job again. Changing only the note leaves the sentence alone. That split keeps a corrected number from wearing an old sentence.",
        "This draft stays off the public journal until the office publishes it. The rule it describes is already the one the desk uses.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Asha Reed",
        role: "Night student",
        quote: "I write the minutes I planned and the minutes I sat. The round clock makes the gap obvious before I look at the sentence.",
        sortOrder: 1,
      },
      {
        name: "Tom Hale",
        role: "Library assistant",
        quote: "The worry numbers are mine. The desk only subtracts them, and a drop keeps the minus sign.",
        sortOrder: 2,
      },
      {
        name: "Elena Cho",
        role: "Invigilator",
        quote: "The gray desk is quiet enough to use between papers. I do not need a second app to remember a thirty-minute block.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Personal desk",
        price: "$0",
        period: "member",
        description: "One person, their own sits, and a CSV of their minutes and scores.",
        features: "Own sits\nRound clock\nOwn CSV\nLight and dark desk",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Hall desk",
        price: "Office",
        period: "staff",
        description: "Staff keep sits, run SIT_CHANGE, and edit the journal. They cannot edit roles or delete accounts.",
        features: "Every sit\nJob button\nJournal\nNo role edits\nNo account deletion",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Install",
        price: "Admin",
        period: "admin",
        description: "The admin holds sitEnabled, role permissions, and account deletion. There is no checkout.",
        features: "sitEnabled\nRoles\nAccount deletion\nAudit\nNo payment",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Round clock mark",
        path: "/icon",
        mime: "image/png",
        note: "App icon. A round clock on exam gray.",
      },
      {
        name: "Exam desk",
        path: "/exam-desk",
        mime: "text/html",
        note: "Public page for the laminate surface and the theme toggle.",
      },
      {
        name: "Filed sentence",
        path: "/filed-sentence",
        mime: "text/html",
        note: "Public page for the SIT_CHANGE line.",
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
