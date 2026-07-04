require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  Events
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// BOT START + SEND REGISTER PANEL
client.once('ready', async () => {
  console.log(`👋 Kyouki Bot online as ${client.user.tag}`);

  const channel = client.channels.cache.find(c => c.name === "registrations");
  if (!channel) return console.log("❌ registrations channel not found");

  const button = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('register_button')
      .setLabel('📝 Register')
      .setStyle(ButtonStyle.Primary)
  );

  channel.send({
    content: `👋 **Welcome to Kyouki**\nPress the button below to register.`,
    components: [button]
  });
});

// ALL INTERACTIONS (button + modal)
client.on(Events.InteractionCreate, async interaction => {

  // 🟦 BUTTON CLICKED → OPEN MODAL
  if (interaction.isButton() && interaction.customId === 'register_button') {

    const modal = new ModalBuilder()
      .setCustomId('register_modal')
      .setTitle('Kyouki Registration');

    const nameInput = new TextInputBuilder()
      .setCustomId('gakuran_name')
      .setLabel('What is your Gakuran name?')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const row = new ActionRowBuilder().addComponents(nameInput);

    modal.addComponents(row);

    await interaction.showModal(modal);
  }

  // 🟩 MODAL SUBMITTED → REGISTER USER
  if (interaction.isModalSubmit() && interaction.customId === 'register_modal') {

    const gakuranName = interaction.fields.getTextInputValue('gakuran_name');
    const member = interaction.member;

    // CHANGE NICKNAME
    try {
      await member.setNickname(`${member.user.username} (${gakuranName})`);
    } catch (err) {
      console.log("❌ Nickname error:", err);
    }

    // GIVE ROOKIE ROLE
    const role = interaction.guild.roles.cache.find(r => r.name === "Rookie");

    if (role) {
      try {
        await member.roles.add(role);
      } catch (err) {
        console.log("❌ Role error:", err);
      }
    } else {
      console.log("❌ Rookie role not found");
    }

    // RESPONSE
    await interaction.reply({
      content: `✅ Registered successfully as **${gakuranName}**. Welcome to Kyouki!`,
      ephemeral: true
    });
  }
});

// LOGIN
client.login(process.env.DISCORD_TOKEN);