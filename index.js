
const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");

// Vérification des variables Railway
if (!process.env.DISCORD_TOKEN) {
  throw new Error("La variable DISCORD_TOKEN est manquante.");
}

if (!process.env.OPENAI_API_KEY) {
  throw new Error("La variable OPENAI_API_KEY est manquante.");
}

// Connexion Discord
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Connexion OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Identifiant du salon IA
const SALON_ID = "1265591397164257290";

// Quand le bot est connecté
client.once("clientReady", (bot) => {
  console.log(`OCSR Assistant IA connecté : ${bot.user.tag}`);
});

// Gestion des erreurs Discord
client.on("error", (error) => {
  console.error("Erreur Discord :", error.message);
});

// Réception des messages
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.channelId !== SALON_ID) return;

  const question = message.content.trim();
  if (!question) return;

  console.log("Message reçu dans le salon IA.");

  try {
    await message.channel.sendTyping();

    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions: `Tu es l'assistant IA officiel de l'OCSR
(Olympic Club des Sourds de Rouen).

Tu réponds en français, simplement, clairement et avec bienveillance.
Tu aides les membres sur le sport, le futsal, le baby-foot,
la pétanque, le padel, le badminton et le fonctionnement associatif.

N'invente jamais une règle ou une information concernant le club.
Si tu ne sais pas, dis-le.`,
      input: question
    });

    const answer =
      response.output_text ||
      "Désolé, je n'ai pas réussi à formuler une réponse.";

    await message.reply({
      content: answer.slice(0, 1900),
      allowedMentions: { repliedUser: false }
    });

    console.log("Réponse IA envoyée.");

  } catch (error) {
    console.error("Erreur IA :", error.message);

    try {
      await message.reply(
        "Désolé, je rencontre un problème technique. Réessaie plus tard."
      );
    } catch (discordError) {
      console.error("Impossible d'envoyer le message :", discordError.message);
    }
  }
});

// Connexion du bot
client.login(process.env.DISCORD_TOKEN).catch((error) => {
  console.error("Erreur de connexion du bot :", error.message);
  process.exit(1);
});
