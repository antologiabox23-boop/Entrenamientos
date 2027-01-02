const TABLES = {
  patterns: 'movement_patterns',
  regions: 'body_regions',
  muscles: 'muscles',
  objectives: 'training_objectives',
  transfers: 'transfer_targets',
};

const asArray = value => Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];

export async function loadClassificationCatalogs(supabase) {
  const entries = await Promise.all(Object.entries(TABLES).map(async ([key, table]) => {
    const { data, error } = await supabase.from(table).select('id,name').order('name');
    if (error) throw new Error(`No se pudo cargar el catálogo ${table}: ${error.message}`);
    return [key, (data || []).map(row => row.name)];
  }));
  const catalogs = Object.fromEntries(entries);
  for (const key of Object.keys(TABLES)) {
    if (!catalogs[key]?.length) throw new Error(`El catálogo ${TABLES[key]} está vacío o no es accesible para esta cuenta.`);
  }
  return catalogs;
}

export async function loadCardClassifications(supabase, userId, catalogs) {
  const tables = [
    'exercise_card_classification',
    'exercise_card_regions',
    'exercise_card_secondary_muscles',
    'exercise_card_transfers',
  ];
  const [classification, regions, secondary, transfers, ...catalogRows] = await Promise.all([
    ...tables.map(table => supabase.from(table).select('*').eq('user_id', userId)),
    ...Object.values(TABLES).map(table => supabase.from(table).select('id,name')),
  ]);
  for (const result of [classification, regions, secondary, transfers, ...catalogRows]) {
    if (result.error) throw new Error(`No se pudo leer la clasificación normalizada: ${result.error.message}`);
  }
  const ids = {};
  Object.keys(TABLES).forEach((key, i) => {
    ids[key] = new Map((catalogRows[i].data || []).map(row => [row.id, row.name]));
  });
  const result = {};
  for (const row of classification.data || []) {
    result[row.card_key] = {
      pattern: ids.patterns.get(row.pattern_id) || '',
      primary: ids.muscles.get(row.primary_muscle_id) || '',
      objective: ids.objectives.get(row.objective_id) || '',
      region: [],
      secondary: [],
      transfer: [],
    };
  }
  for (const row of regions.data || []) {
    if (result[row.card_key]) {
      const value = ids.regions.get(row.region_id);
      if (value) result[row.card_key].region.push(value);
    }
  }
  for (const row of secondary.data || []) {
    if (result[row.card_key]) {
      const value = ids.muscles.get(row.muscle_id);
      if (value) result[row.card_key].secondary.push(value);
    }
  }
  for (const row of transfers.data || []) {
    if (result[row.card_key]) {
      const value = ids.transfers.get(row.transfer_target_id);
      if (value) result[row.card_key].transfer.push(value);
    }
  }
  return result;
}

export async function saveCardClassifications(supabase, userId, items, catalogs) {
  if (!items.length) return;
  const keys = items.map(item => item.key);
  const ids = {};
  for (const [key, table] of Object.entries(TABLES)) {
    const { data, error } = await supabase.from(table).select('id,name');
    if (error) throw new Error(`No se pudo consultar ${table}: ${error.message}`);
    ids[key] = new Map((data || []).map(row => [row.name, row.id]));
  }
  const requireId = (catalog, value, field, optional = false) => {
    if (!value && optional) return null;
    const id = ids[catalog].get(value);
    if (!id) throw new Error(`El valor "${value}" de ${field} no existe en el catálogo de Supabase.`);
    return id;
  };
  const classRows = items.map(({ key, card }) => ({
    user_id: userId,
    card_key: key,
    pattern_id: requireId('patterns', card.pattern, 'patrón'),
    primary_muscle_id: requireId('muscles', card.primary, 'músculo principal'),
    objective_id: requireId('objectives', card.objective, 'objetivo'),
    updated_at: new Date().toISOString(),
  }));
  const { error: classError } = await supabase.from('exercise_card_classification')
    .upsert(classRows, { onConflict: 'user_id,card_key' });
  if (classError) throw new Error(`No se pudo guardar la clasificación principal: ${classError.message}`);

  // Older cards used broad region labels (e.g. "Tren inferior"). The
  // normalized catalog is intentionally specific, so discard only these
  // legacy aggregate labels instead of trying to insert them as body regions.
  const legacyAggregateRegions = new Set(['Tren inferior', 'Tren superior', 'Core', 'Cuerpo completo']);
  const links = [
    ['exercise_card_regions', 'region_id', 'regions', item =>
      asArray(item.card.region).filter(value => !legacyAggregateRegions.has(value))],
    ['exercise_card_secondary_muscles', 'muscle_id', 'muscles', item => asArray(item.card.secondary)],
    ['exercise_card_transfers', 'transfer_target_id', 'transfers', item => asArray(item.card.transfer)],
  ];
  for (const [table, idColumn, catalog, valuesFor] of links) {
    const { error: deleteError } = await supabase.from(table).delete().eq('user_id', userId).in('card_key', keys);
    if (deleteError) throw new Error(`No se pudieron actualizar relaciones en ${table}: ${deleteError.message}`);
    const rows = items.flatMap(item => valuesFor(item).map(value => ({
      user_id: userId,
      card_key: item.key,
      [idColumn]: requireId(catalog, value, table),
    })));
    if (rows.length) {
      const { error } = await supabase.from(table).insert(rows);
      if (error) throw new Error(`No se pudieron guardar relaciones en ${table}: ${error.message}`);
    }
  }
}

export async function loadCardMetadata(supabase, userId) {
  const { data, error } = await supabase.from('exercise_card_metadata').select('*').eq('user_id', userId);
  if (error) throw new Error('No se pudieron cargar los metadatos de las fichas: ' + error.message);
  const asArray = value => Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
  return Object.fromEntries((data || []).map(row => [row.card_key, {
    use: row.use_group || '', demand: row.demand || '', joint: row.joint || '', note: row.note || '',
    capacities: asArray(row.capacities), master: row.master || '', mainFunction: row.main_function || '',
    otherFunctions: asArray(row.other_functions), family: row.family || '', aliases: asArray(row.aliases),
    sequence: asArray(row.sequence), variants: asArray(row.variants), own: !!row.own
  }]));
}

export async function saveCardMetadata(supabase, userId, items) {
  if (!items.length) return;
  const asArray = value => Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
  const rows = items.map(({ key, card }) => ({
    user_id: userId, card_key: key, use_group: card.use || null, demand: card.demand || null,
    joint: card.joint || null, note: card.note || null, capacities: asArray(card.capacities),
    master: card.master || null, main_function: card.mainFunction || null,
    other_functions: asArray(card.otherFunctions), family: card.family || null,
    aliases: asArray(card.aliases), sequence: asArray(card.sequence), variants: asArray(card.variants),
    own: !!card.own, updated_at: new Date().toISOString()
  }));
  const { error } = await supabase.from('exercise_card_metadata').upsert(rows, { onConflict: 'user_id,card_key' });
  if (error) throw new Error('No se pudieron guardar los metadatos de las fichas: ' + error.message);
}
