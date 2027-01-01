import * as migration_20261016_001343_initial from './20261016_001343_initial';
import * as migration_20270101_202232_add_leads_collection from './20270101_202232_add_leads_collection';

export const migrations = [
  {
    up: migration_20261016_001343_initial.up,
    down: migration_20261016_001343_initial.down,
    name: '20261016_001343_initial',
  },
  {
    up: migration_20270101_202232_add_leads_collection.up,
    down: migration_20270101_202232_add_leads_collection.down,
    name: '20270101_202232_add_leads_collection'
  },
];
