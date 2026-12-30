// Fills an empty database with the starting content. Once the database has content this does nothing,
// so trips the team has changed or deleted stay that way. Add --again to put missing starting items back.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { dbUrl } from "../lib/db-url";
import data from "./seed-data.json";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: dbUrl() }) });

async function main() {
  if (!process.argv.includes("--again") && (await db.setting.count())) return console.log("The database already has content, so nothing was added.");
  const skipDuplicates = true;
  const [t, d, c, p] = await Promise.all([
    db.trip.createMany({ data: data.trips, skipDuplicates }),
    db.destination.createMany({ data: data.destinations, skipDuplicates }),
    db.course.createMany({ data: data.courses, skipDuplicates }),
    db.post.createMany({ data: data.posts, skipDuplicates }),
  ]);
  // saved last, so a first run that stopped halfway is finished next time
  await db.setting.createMany({ data: [{ key: "main", data: data.site }], skipDuplicates });
  console.log(`Added ${t.count} trips, ${d.count} destinations, ${c.count} courses and ${p.count} stories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
