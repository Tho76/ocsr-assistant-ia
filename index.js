const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SALON_ID = "1511790738860540034";

client.once("clientReady", () => {
  console.log(`OCSR Assistant IA connecté : ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  console.log("Message reçu :", message.content, "Salon :", message.channelId);

  if (message.author.bot) return;
  if (message.channelId !== SALON_ID) return;

  const question = message.content.trim();
  if (!question) return;

  try {
    await message.channel.sendTyping();

    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions: "Tu es l'assistant IA officiel de l'OCSR, Olympic Club des Sourds de Rouen. Tu réponds en français, simplement, clairement et avec bienveillance. Tu aides les membres sur le sport, le futsal, le baby-foot, la pétanque, le padel, le badminton et le fonctionnement associatif. N'invente jamais une règle ou une information concernant le club. Si tu ne sais pas, dis-le.",
      input: question
    });

    const answer = response.output_text || "Désolé, je n'ai pas réussi à formuler une réponse.";

    await message.reply({
      content: answer.slice(0, 1900),
      allowedMentions: { repliedUser: false }
    });

  } catch (error) {
    console.error("Erreur IA :", error);
    await message.reply("Désolé, je rencontre un problème technique. Réessaie plus tard.");
  }
});

client.login(process.env.DISCORD_TOKEN);
