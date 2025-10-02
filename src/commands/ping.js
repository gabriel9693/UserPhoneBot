import { ApplicationCommandOptionType } from 'discord.js';

export const data = {
    name: 'ping',
    description: 'Pings the user x number of times', 
    options: [
        {
            name: 'user', 
            description: 'The user to ping', 
            type: ApplicationCommandOptionType.User, 
            required: true,
        },
        {
            name: 'x', 
            description: 'Number of times to ping the user', 
            type: ApplicationCommandOptionType.Integer, 
            required: true,
        }
    ]
}

export async function run({interaction}) {
    const user = interaction.options.getUser('user');
    const x = interaction.options.getInteger('x');
    
    if(!Number.isInteger(x)) {
        return interaction.reply("Not a valid integer.");
    }

    for (let i = 0; i < x; i++) {
        await interaction.channel.send(`${user}`);
    }
}

export const options = {
    deleted: false
}