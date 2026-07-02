/**
 * @param { import("knex").Knex } knex
 */
exports.up = function(knex) {
  return knex.schema.createTable('petugas_tolak_tugas', (table) => {
    table.increments('id').primary();
    table.integer('petugas_id').unsigned().notNullable()
      .references('petugas_id').inTable('petugas').onDelete('CASCADE');
    table.integer('permintaan_id').unsigned().notNullable()
      .references('id_permintaan').inTable('permintaan').onDelete('CASCADE');
    table.timestamps(true, true);
    
    // Ensure a petugas can only reject a specific task once
    table.unique(['petugas_id', 'permintaan_id']);
  });
};

/**
 * @param { import("knex").Knex } knex
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('petugas_tolak_tugas');
};
