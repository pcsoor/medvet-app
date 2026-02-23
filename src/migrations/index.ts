import * as migration_20260221_195137_add_special_days from './20260221_195137_add_special_days';
import * as migration_20260221_202549_add_contact_section_block from './20260221_202549_add_contact_section_block';

export const migrations = [
  {
    up: migration_20260221_195137_add_special_days.up,
    down: migration_20260221_195137_add_special_days.down,
    name: '20260221_195137_add_special_days',
  },
  {
    up: migration_20260221_202549_add_contact_section_block.up,
    down: migration_20260221_202549_add_contact_section_block.down,
    name: '20260221_202549_add_contact_section_block'
  },
];
