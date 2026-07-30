import { REST, Routes } from 'discord.js';
import { assertRuntimeEnv, env } from '../src/config/env.js';
import { data as qrCommand } from '../src/commands/qr.js';

assertRuntimeEnv();
const rest = new REST({ version: '10' }).setToken(env.discordToken);
const body = [qrCommand.toJSON()];
const route = env.guildId ? Routes.applicationGuildCommands(env.clientId, env.guildId) : Routes.applicationCommands(env.clientId);
await rest.put(route, { body });
console.log(`Registered ${body.length} slash command(s) ${env.guildId ? `for guild ${env.guildId}` : 'globally'}.`);
