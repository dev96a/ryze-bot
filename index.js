require("dotenv").config();
const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ButtonBuilder, 
  ActionRowBuilder, 
  ButtonStyle 
} = require("discord.js");
const axios = require("axios");

const CHANNEL_ID = "1469005153335116010";
const FIVEM_IP = "104.234.65.239:30120";

const BANNER_GIF = "https://cdn.discordapp.com/attachments/1473331724766154869/1473331762246451271/Pagina_-_Ryze_RP_-_by_Design_Ideal.gif?ex=699d12e1&is=699bc161&hm=89d8255e2ddf47aff4d968871e291fec91a111494f4604e43dd98933f89ce60d&";
const LOGO_THUMB = "https://cdn.discordapp.com/attachments/1473331724766154869/1475489016924344462/GIF_-_Ryze_RP_-_by_Design_Ideal.gif?ex=699dabba&is=699c5a3a&hm=86cb3430be3a2ab343549a286eb5be31a7dde713f4f7f5b4a0eec35407ccda64&";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
  ]
});

let messageId = null;

async function getFiveMStatus() {
  try {
    const playersRes = await axios.get(`http://${FIVEM_IP}/players.json`);
    const infoRes = await axios.get(`http://${FIVEM_IP}/info.json`);

    const players = playersRes.data.length;
    const max = infoRes.data.vars.sv_maxClients;

    return { players, max };
  } catch {
    return null;
  }
}

function getColorByPercentage(percentage) {
  if (percentage <= 40) return 0x2ECC71; // Verde
  if (percentage <= 75) return 0xF1C40F; // Amarelo
  return 0xE74C3C; // Vermelho
}

function createProgressBar(players, max) {
  const totalBars = 12;
  const percentage = players / max;
  const filledBars = Math.round(percentage * totalBars);
  const emptyBars = totalBars - filledBars;

  return "🟥".repeat(filledBars) + "⬛".repeat(emptyBars);
}

async function updateMessage() {
  const channel = await client.channels.fetch(CHANNEL_ID);
  const status = await getFiveMStatus();

  let embed;

  if (!status) {
    embed = new EmbedBuilder()
      .setTitle("🔥 RYZE RP")
      .setDescription("```diff\n- SERVIDOR OFFLINE```")
      .setColor(0x8B0000)
      .setThumbnail(LOGO_THUMB)
      .setImage(BANNER_GIF)
      .setFooter({ text: "Ryze RP • Atualização automática" });
  } else {
    const percentage = Math.round((status.players / status.max) * 100);
    const dynamicColor = getColorByPercentage(percentage);
    const progressBar = createProgressBar(status.players, status.max);

    embed = new EmbedBuilder()
      .setTitle("🔥 RYZE RP • STATUS")
      .setColor(dynamicColor)
      .setThumbnail(LOGO_THUMB)
      .setImage(BANNER_GIF)
      .addFields(
        { name: "📊 STATUS", value: "```yaml\nONLINE```", inline: true },
        { name: "👥 JOGADORES", value: `\`\`\`ini\n[ ${status.players} / ${status.max} ]\`\`\``, inline: true },
        { name: "📈 LOTAÇÃO", value: `\`\`\`\n${progressBar}\n${percentage}%\`\`\`` },
        { name: "🔗 IP FIVEM", value: `\`\`\`fix\nconnect ${FIVEM_IP}\`\`\`` }
      )
      .setFooter({ 
        text: `Atualizado em ${new Date().toLocaleString("pt-BR")}` 
      });
  }

  const button = new ButtonBuilder()
    .setLabel("🚀 CONECTAR RYZE RP")
    .setStyle(ButtonStyle.Link)
    .setURL("https://cfx.re/join/lv8vzj");

  const row = new ActionRowBuilder().addComponents(button);

  if (!messageId) {
    const msg = await channel.send({ embeds: [embed], components: [row] });
    messageId = msg.id;
  } else {
    try {
      const msg = await channel.messages.fetch(messageId);
      await msg.edit({ embeds: [embed], components: [row] });
    } catch {
      const msg = await channel.send({ embeds: [embed], components: [row] });
      messageId = msg.id;
    }
  }
}

client.once("clientReady", async () => {
  console.log("🔥 Ryze RP Ultra Bot Online");
  await updateMessage();
  setInterval(updateMessage, 60000);
});

client.login(process.env.TOKEN);