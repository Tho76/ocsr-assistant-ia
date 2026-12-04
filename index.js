
const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");

if (!process.env.DISCORD_TOKEN) {
  throw new Error("DISCORD_TOKEN manquant.");
}

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY manquante.");
}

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

const SALON_ID = "1265591397164257290";
const DELAI = 5 * 60 * 1000;

let messagesEnAttente = [];
let timer = null;
let traitementEnCours = false;

client.once("clientReady", () => {
  console.log(`OCSR Assistant IA connecté : ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.channelId !== SALON_ID) return;

  const contenu = message.content.trim();
  if (!contenu) return;

  messagesEnAttente.push({
    auteur: message.author.username,
    contenu: contenu,
    message: message
  });

  console.log("Message ajouté à la discussion.");

  if (!timer && !traitementEnCours) {
    timer = setTimeout(repondreDiscussion, DELAI);
    console.log("Réponse prévue dans 5 minutes.");
  }
});

async function repondreDiscussion() {
  timer = null;

  if (traitementEnCours || messagesEnAttente.length === 0) return;

  traitementEnCours = true;

  const discussion = messagesEnAttente;
  messagesEnAttente = [];

  const dernierMessage = discussion[discussion.length - 1].message;

  const historique = discussion.map((m) =>
    `${m.auteur} : ${m.contenu}`
  ).join("\n");

  try {
    await dernierMessage.channel.sendTyping();

    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions: `Tu es l'assistant IA officiel de l'OCSR
(Olympic Club des Sourds de Rouen).

Tu réponds en français, simplement, clairement et avec bienveillance.

Tu aides les membres sur :
- Le futsal
- Le baby-foot
- La pétanque
- Le padel
- Le badminton
- La vie associative de l'OCSR

Tu reçois plusieurs messages d'une discussion.
Comprends le contexte et réponds principalement
à la dernière intervention.

Ne répète pas inutilement les réponses déjà données.
N'invente jamais une règle ou une information.
Si tu ne sais pas, dis-le honnêtement.

Tu peux aussi répondre aux discussions générales
avec humour et convivialité, tout en restant respectueux.`,
      input: historique
    });

    const reponse = response.output_text ||
      "Je n'ai pas réussi à formuler une réponse.";

    await dernierMessage.reply({
      content: reponse.slice(0, 1900),
      allowedMentions: { repliedUser: false }
    });

    console.log("Réponse envoyée.");

  } catch (error) {
    console.error("Erreur IA :", error.message);

    await dernierMessage.reply({
      content: `👋 Coucou !

Je suis l'assistant IA de l'OCSR (Olympic Club des Sourds de Rouen). 🤖

Oups ! Je rencontre actuellement un petit souci technique et je n'arrive pas à répondre pour le moment.

Pas d'inquiétude, réessaie un peu plus tard !

Merci pour ta patience et à très bientôt ! 😊`,
      allowedMentions: { repliedUser: false }
    }).catch(console.error);

  } finally {
    traitementEnCours = false;

    if (messagesEnAttente.length > 0 && !timer) {
      timer = setTimeout(repondreDiscussion, DELAI);
    }
  }
}

client.login(process.env.DISCORD_TOKEN);
