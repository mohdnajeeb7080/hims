const { Pool, types } = require('pg');

types.setTypeParser(1082, function (value) { return value; });
types.setTypeParser(1700, function (value) { return parseFloat(value); });
types.setTypeParser(20, function (value) { return parseInt(value, 10); });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/hims',
});

const tablesSql = `
create table if not exists hospitals(
  id serial primary key, name text not null, created_at timestamptz default now());

create table if not exists users(
  id serial primary key, name text, email text unique not null, password text not null,
  role text not null, hospital_id int references hospitals(id) on delete cascade);

create table if not exists patients(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  name text not null, age int, gender text, phone text, address text, blood_group text,
  status text default 'Outpatient', reg_date date default current_date);

create table if not exists opd(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, doctor text, complaint text, visit_date date default current_date, fee numeric default 0);

create table if not exists admissions(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, ward text, bed text, doctor text,
  admit_date date default current_date, discharge_date date, status text default 'Admitted');

create table if not exists appointments(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, doctor text, appt_date date, appt_time time, status text default 'Booked');

create table if not exists bills(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, description text, amount numeric default 0,
  status text default 'Pending', bill_date date default current_date);

create table if not exists lab_tests(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, test_name text, charge numeric default 0,
  status text default 'Pending', result text, test_date date default current_date);

create table if not exists medicines(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  name text not null, category text, stock int default 0, price numeric default 0, expiry date);

create table if not exists inventory(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  item text not null, quantity int default 0, unit text, min_level int default 10);

create table if not exists records(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, doctor text, visit_date date default current_date, diagnosis text, treatment text);

create table if not exists reports(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, doctor text, report_type text, report_date date default current_date,
  findings text, status text default 'Ready');

create table if not exists prescriptions(
  id serial primary key, hospital_id int references hospitals(id) on delete cascade,
  patient_name text not null, doctor text, medicine text, dosage text, quantity int default 1,
  notes text, presc_date date default current_date, status text default 'Awaiting Authorization');

alter table users add column if not exists specialty text;
alter table users add column if not exists fee numeric default 0;
alter table users add column if not exists patient_id int;
alter table appointments add column if not exists fee numeric default 0;
`;

async function createTables() {
  await pool.query(tablesSql);
}

module.exports = { pool, createTables };
