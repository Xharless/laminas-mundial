import { getDb } from "../api/queries/connection";
import { teams, stickers } from "./schema";

const WORLD_CUP_TEAMS = [
  { code: "QAT", name: "Qatar", flag: "🇶🇦", group: "A" },
  { code: "ECU", name: "Ecuador", flag: "🇪🇨", group: "A" },
  { code: "SEN", name: "Senegal", flag: "🇸🇳", group: "A" },
  { code: "NED", name: "Netherlands", flag: "🇳🇱", group: "A" },
  { code: "ENG", name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", group: "B" },
  { code: "IRN", name: "IR Iran", flag: "🇮🇷", group: "B" },
  { code: "USA", name: "USA", flag: "🇺🇸", group: "B" },
  { code: "WAL", name: "Wales", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿", group: "B" },
  { code: "ARG", name: "Argentina", flag: "🇦🇷", group: "C" },
  { code: "KSA", name: "Saudi Arabia", flag: "🇸🇦", group: "C" },
  { code: "MEX", name: "Mexico", flag: "🇲🇽", group: "C" },
  { code: "POL", name: "Poland", flag: "🇵🇱", group: "C" },
  { code: "FRA", name: "France", flag: "🇫🇷", group: "D" },
  { code: "AUS", name: "Australia", flag: "🇦🇺", group: "D" },
  { code: "DEN", name: "Denmark", flag: "🇩🇰", group: "D" },
  { code: "TUN", name: "Tunisia", flag: "🇹🇳", group: "D" },
  { code: "ESP", name: "Spain", flag: "🇪🇸", group: "E" },
  { code: "CRC", name: "Costa Rica", flag: "🇨🇷", group: "E" },
  { code: "GER", name: "Germany", flag: "🇩🇪", group: "E" },
  { code: "JPN", name: "Japan", flag: "🇯🇵", group: "E" },
  { code: "BEL", name: "Belgium", flag: "🇧🇪", group: "F" },
  { code: "CAN", name: "Canada", flag: "🇨🇦", group: "F" },
  { code: "MAR", name: "Morocco", flag: "🇲🇦", group: "F" },
  { code: "CRO", name: "Croatia", flag: "🇭🇷", group: "F" },
  { code: "BRA", name: "Brazil", flag: "🇧🇷", group: "G" },
  { code: "SRB", name: "Serbia", flag: "🇷🇸", group: "G" },
  { code: "SUI", name: "Switzerland", flag: "🇨🇭", group: "G" },
  { code: "CMR", name: "Cameroon", flag: "🇨🇲", group: "G" },
  { code: "POR", name: "Portugal", flag: "🇵🇹", group: "H" },
  { code: "GHA", name: "Ghana", flag: "🇬🇭", group: "H" },
  { code: "URU", name: "Uruguay", flag: "🇺🇾", group: "H" },
  { code: "KOR", name: "Korea Republic", flag: "🇰🇷", group: "H" },
];

function generateAlbumStickers() {
  const stickerList: { number: string; category: string; subcategory: string | null; teamId: null }[] = [];

  // FWC (FIFA World Cup) - Intro section: 1-29
  for (let i = 1; i <= 29; i++) {
    const subcat = i <= 4 ? "Official" : i <= 18 ? "Stadium" : i <= 22 ? "Mascot" : "Legend";
    stickerList.push({
      number: `FWC ${i}`,
      category: "FWC",
      subcategory: subcat,
      teamId: null,
    });
  }

  // Team stickers (20 per team): Team Photo, Logo, + 18 players
  for (const team of WORLD_CUP_TEAMS) {
    // Team photo and logo
    stickerList.push({
      number: `${team.code} 1`,
      category: team.code,
      subcategory: "Team Photo",
      teamId: null,
    });
    stickerList.push({
      number: `${team.code} 2`,
      category: team.code,
      subcategory: "Logo",
      teamId: null,
    });
    // 18 players
    for (let i = 3; i <= 20; i++) {
      stickerList.push({
        number: `${team.code} ${i}`,
        category: team.code,
        subcategory: i <= 11 ? "Player" : "Substitute",
        teamId: null,
      });
    }
  }

  return stickerList;
}

async function seed() {
  const db = getDb();
  console.log("Seeding World Cup Album data...");

  // Insert teams
  console.log("Inserting teams...");
  const existingTeams = await db.select().from(teams);
  if (existingTeams.length === 0) {
    await db.insert(teams).values(WORLD_CUP_TEAMS);
    console.log(`Inserted ${WORLD_CUP_TEAMS.length} teams`);
  } else {
    console.log("Teams already exist, skipping...");
  }

  // Insert stickers
  console.log("Inserting stickers...");
  const existingStickers = await db.select().from(stickers);
  if (existingStickers.length === 0) {
    const albumStickers = generateAlbumStickers();
    // Insert in batches of 50 to avoid query size limits
    for (let i = 0; i < albumStickers.length; i += 50) {
      const batch = albumStickers.slice(i, i + 50);
      await db.insert(stickers).values(batch);
    }
    console.log(`Inserted ${albumStickers.length} stickers`);
  } else {
    console.log("Stickers already exist, skipping...");
  }

  console.log("Seed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
