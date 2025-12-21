import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { mysqlTable, int, text, timestamp, varchar, mysqlEnum } from "drizzle-orm/mysql-core";

// Define schema inline
const themes = mysqlTable("themes", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

const questions = mysqlTable("questions", {
  id: int("id").autoincrement().primaryKey(),
  themeId: int("themeId").notNull(),
  text: text("text").notNull(),
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is not set");
  process.exit(1);
}

async function seed() {
  try {
    // Create connection
    const connection = await mysql.createConnection(DATABASE_URL);
    const db = drizzle(connection);

    console.log("🌱 Starting database seed...");

    // Define 8 themes with questions
    const themesData = [
      {
        title: "Детство",
        description: "Воспоминания о ваших ранних годах и детских приключениях",
        questions: [
          "Какое ваше самое яркое воспоминание из детства?",
          "Какой была ваша любимая игра или занятие в детстве?",
          "Расскажите о вашем лучшем друге из детства",
          "Какой была ваша первая школа?",
        ],
      },
      {
        title: "Первая любовь",
        description: "Истории о первой влюбленности и романтических чувствах",
        questions: [
          "Как вы встретили свою первую любовь?",
          "Какое было ваше первое свидание?",
          "Какой момент вы запомнили больше всего?",
          "Как эта любовь повлияла на вас?",
        ],
      },
      {
        title: "Семейные традиции",
        description: "Семейные обычаи, праздники и традиции, которые вас объединяют",
        questions: [
          "Какая самая важная семейная традиция в вашей семье?",
          "Как вы обычно отмечаете главные праздники?",
          "Какие традиции вы хотели бы передать своим детям?",
          "Расскажите о самом запоминающемся семейном событии",
        ],
      },
      {
        title: "Путешествия",
        description: "Приключения и путешествия, которые изменили вашу жизнь",
        questions: [
          "Какое было ваше самое незабываемое путешествие?",
          "Какую страну или место вы хотели бы посетить?",
          "Какой был самый интересный момент в путешествии?",
          "Как путешествия повлияли на вашу личность?",
        ],
      },
      {
        title: "Достижения и успехи",
        description: "Ваши личные победы, достижения и моменты гордости",
        questions: [
          "Какое ваше самое большое достижение?",
          "Как вы преодолели трудности на пути к успеху?",
          "Какой момент успеха вы помните больше всего?",
          "Какой совет вы дали бы себе в начале пути?",
        ],
      },
      {
        title: "Люди, которые повлияли на вас",
        description: "Истории о людях, которые сыграли важную роль в вашей жизни",
        questions: [
          "Кто был самым влиятельным человеком в вашей жизни?",
          "Какой урок вы получили от этого человека?",
          "Как вы выражали свою благодарность?",
          "Что вы хотели бы им сказать сейчас?",
        ],
      },
      {
        title: "Мечты и цели",
        description: "Ваши мечты, амбиции и планы на будущее",
        questions: [
          "Какая ваша главная мечта в жизни?",
          "Какие шаги вы предпринимаете для её достижения?",
          "Какой была бы ваша жизнь, если бы вы достигли этой мечты?",
          "Что вас вдохновляет каждый день?",
        ],
      },
      {
        title: "Жизненные уроки",
        description: "Важные уроки и мудрость, которые вы получили из опыта",
        questions: [
          "Какой самый важный урок вы извлекли из жизни?",
          "Как вы справились с самым сложным периодом?",
          "Что вы бы изменили в своём прошлом?",
          "Какой совет вы дали бы молодому поколению?",
        ],
      },
    ];

    // Insert themes and questions
    for (const themeData of themesData) {
      // Insert theme
      const [themeResult] = await db
        .insert(themes)
        .values({
          title: themeData.title,
          description: themeData.description,
        });

      console.log(`✅ Created theme: ${themeData.title}`);

      // Get the inserted theme ID
      const themeId = themeResult.insertId;

      // Insert questions for this theme
      for (const questionText of themeData.questions) {
        await db.insert(questions).values({
          themeId: themeId,
          text: questionText,
        });
      }

      console.log(
        `   ✅ Added ${themeData.questions.length} questions to "${themeData.title}"`
      );
    }

    console.log("\n🎉 Database seed completed successfully!");
    await connection.end();
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();
