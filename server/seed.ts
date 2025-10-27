import { db } from "./db";
import { users, agents, agentReviews } from "../shared/schema";
import { nanoid } from "nanoid";

async function seed() {
  console.log("Starting database seed...");

  console.log("Creating creator users...");
  const creators: any = await db.insert(users).values([
    {
      id: nanoid(),
      email: "admin@naijaprompt.ng",
      firstName: "Admin",
      lastName: "NaijaPrompt",
      profileImageUrl: null,
      balance: "10000.00",
      referralCode: "ADMIN001",
      isCreator: true,
    },
  ]).returning();

  const creatorIds = creators.map((c: any) => c.id);
  console.log(`✓ Created ${creators.length} creator users`);

  console.log("Creating AI agents...");
  const agentsData = [
    // African AI Agents
    {
      id: nanoid(),
      title: "FlintAI",
      description: "FlintAI is an advanced AI assistant that helps with various tasks including conversations, problem-solving, and creative thinking. Experience intelligent conversations powered by cutting-edge AI technology.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 23.png",
      agentUrl: "https://flintai.chat/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "ChatATP",
      description: "ChatATP is an African-focused AI chatbot assistant designed to understand local context and provide relevant assistance. Get help with everyday tasks, questions, and conversations in a way that resonates with African users.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 27.png",
      agentUrl: "https://chat-atp.com/home",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "LangEasy by Awarri",
      description: "LangEasy is Nigeria's first multilingual AI platform supporting African languages including Yoruba, Hausa, Igbo, and Pidgin. Translate, communicate, and preserve African languages with AI-powered assistance.",
      category: "Education",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/download.avif",
      agentUrl: "https://www.langeasy.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Awadoc",
      description: "Your AI-powered healthcare assistant on WhatsApp. Get instant medical insights, symptom checking, and 24/7 health advice. Connect with verified doctors for consultations, medication orders, and lab tests.",
      category: "Health",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 29.png",
      agentUrl: "https://www.awadoc.com/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Xara",
      description: "Xara is your AI banking assistant on WhatsApp. Send money, pay bills, track spending, and manage finances through simple chat conversations in English or Nigerian Pidgin. Banking made as easy as texting!",
      category: "Business",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 30.png",
      agentUrl: "https://usexara.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Lua",
      description: "Lua is an intelligent AI chat assistant designed to help with various tasks and conversations. Experience natural, helpful interactions powered by advanced AI technology. Get answers, assistance, and support whenever you need it.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 31.png",
      agentUrl: "https://chat.heylua.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    // International Agents - Using recognizable logos
    {
      id: nanoid(),
      title: "ChatGPT",
      description: "OpenAI's advanced conversational AI assistant",
      category: "AI Assistant",
      pricePerHour: "15000",
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/ChatGPT_logo.svg/512px-ChatGPT_logo.svg.png",
      agentUrl: "https://chat.openai.com/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Claude",
      description: "Anthropic's helpful, harmless, and honest AI assistant",
      category: "AI Assistant",
      pricePerHour: "12000",
      imageUrl: "https://cdn.sanity.io/images/4zrzovbb/website/8b0d730e6a8565210254766eccd1f9b6e9f3f7b6-512x512.png",
      agentUrl: "https://claude.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Google Gemini",
      description: "Google's most capable AI model",
      category: "AI Assistant",
      pricePerHour: "10000",
      imageUrl: "https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg",
      agentUrl: "https://gemini.google.com/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Microsoft Copilot",
      description: "Your AI-powered productivity assistant",
      category: "Productivity",
      pricePerHour: "8000",
      imageUrl: "https://cdn.worldvectorlogo.com/logos/microsoft-copilot.svg",
      agentUrl: "https://copilot.microsoft.com/",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Grok",
      description: "xAI's witty and rebellious AI assistant",
      category: "AI Assistant",
      pricePerHour: "14000",
      imageUrl: "https://pbs.twimg.com/profile_images/1721496936763662336/YCV7tYYC_400x400.jpg",
      agentUrl: "https://x.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
  ];

  const createdAgents: any = await db.insert(agents).values(agentsData).returning();
  console.log(`✓ Created ${createdAgents.length} AI agents`);

  console.log("Creating regular users...");
  const regularUsers: any = await db.insert(users).values([
    {
      id: nanoid(),
      email: "john@example.com",
      firstName: "John",
      lastName: "Doe",
      profileImageUrl: null,
      balance: "1500.00",
      referralCode: "JOHN123",
      isCreator: false,
    },
    {
      id: nanoid(),
      email: "jane@example.com",
      firstName: "Jane",
      lastName: "Smith",
      profileImageUrl: null,
      balance: "2000.00",
      referralCode: "JANE456",
      isCreator: false,
    },
  ]).returning();
  console.log(`✓ Created ${regularUsers.length} regular users`);

  console.log("Creating agent reviews...");
  const reviewsData = [];
  const reviewTexts = [
    "Excellent service! Very helpful and responsive.",
    "Amazing agent, solved my problem quickly.",
    "Great experience, highly recommend!",
    "Professional and knowledgeable.",
    "Very satisfied with the results.",
  ];

  for (const agent of createdAgents) {
    const numReviews = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < numReviews; i++) {
      reviewsData.push({
        id: nanoid(),
        userId: regularUsers[i % regularUsers.length].id,
        agentId: agent.id,
        rating: Math.floor(Math.random() * 2) + 4,
        review: reviewTexts[Math.floor(Math.random() * reviewTexts.length)],
      });
    }
  }

  await db.insert(agentReviews).values(reviewsData);
  console.log(`✓ Created ${reviewsData.length} agent reviews`);

  console.log("\n✅ Database seed completed successfully!");
  console.log(`   - ${creators.length} creators`);
  console.log(`   - ${regularUsers.length} regular users`);
  console.log(`   - ${createdAgents.length} agents`);
  console.log(`   - ${reviewsData.length} reviews`);

  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});