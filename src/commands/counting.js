import { countingModel } from '../schemas/counting.js'
import { ApplicationCommandOptionType } from 'discord.js'

export const data = {
    name: 'set-counting-channel',
    description: 'Sets the counting channel for this server', 
    options: [
        {
            name: 'channel', 
            description: 'The counting channel', 
            type: ApplicationCommandOptionType.Channel,
            required: true
        }
    ]
}
 
export async function run({interaction, client, handler}){
    const chn = interaction.options.getChannel('channel');
    const guildId = interaction.guild.id;

    let countingChannel = countingModel.findOneAndUpdate({ guildId }, { upsert: true, new: true });
}
 
export const options = {
    deleted: false
}