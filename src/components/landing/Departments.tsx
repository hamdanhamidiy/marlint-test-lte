'use client';

import React, { useState } from 'react';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import type { Department } from '@/lib/packages';

const TEAMS: Array<{
  key: Department;
  name: string;
  roles: string[];
  tasks: string;
  phrase: string;
  tests: string;
}> = [
  {
    key: 'housekeeping',
    name: 'Housekeeping',
    roles: ['Cabin Steward', 'Housekeeping Attendant', 'Laundry'],
    tasks: 'Merapikan kabin, turndown service, linen, dan menjawab permintaan tamu lewat telepon.',
    phrase: 'I’m sorry for the wait. I’ll bring two extra towels right away.',
    tests: 'Test 2',
  },
  {
    key: 'galley',
    name: 'Galley',
    roles: ['Commis Chef', 'Cook', 'Galley Utility'],
    tasks: 'Membaca resep dan label alergen, ikut instruksi chef, dan menjaga suhu penyimpanan.',
    phrase: 'Yes, Chef. The sauce is ready and the label says “contains nuts”.',
    tests: 'Test 3 dan 9',
  },
  {
    key: 'restaurant',
    name: 'Restoran',
    roles: ['Waiter', 'Assistant Waiter', 'Buffet Attendant'],
    tasks: 'Menyambut tamu, menjelaskan menu, mencatat pesanan, dan menangani alergi makanan.',
    phrase: 'Today’s special is grilled salmon. Do you have any allergies?',
    tests: 'Test 4',
  },
  {
    key: 'bar',
    name: 'Bar',
    roles: ['Bartender', 'Bar Waiter', 'Barista'],
    tasks: 'Menawarkan minuman, paket minuman, dan menolak dengan sopan saat tamu sudah cukup.',
    phrase: 'Would you like to see our non-alcoholic cocktails as well?',
    tests: 'Test 5',
  },
  {
    key: 'front-office',
    name: 'Front office',
    roles: ['Guest Services', 'Receptionist', 'Shore Excursion'],
    tasks: 'Check-in, kartu kabin, informasi pelabuhan, tagihan, dan keluhan tamu.',
    phrase: 'All aboard time in Phuket is 5:30 p.m. Please don’t be late.',
    tests: 'Test 6 dan 8',
  },
  {
    key: 'safety',
    name: 'Keselamatan',
    roles: ['Semua kru hotel'],
    tasks: 'Muster drill, mengarahkan tamu ke titik kumpul, dan memahami pengumuman darurat.',
    phrase: 'Please put on your life jacket and follow me to station B.',
    tests: 'Test 7',
  },
];

/** Departemen hotel kapal yang dilatih, dengan kalimat kerja nyata tiap tim. */
export default function Departments() {
  const [active, setActive] = useState(0);
  const team = TEAMS[active];

  return (
    <section id="departemen" aria-labelledby="judul-departemen" className="bg-white">
      <div className="page-x mx-auto max-w-page py-24 lg:py-36">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HoistText id="judul-departemen" className="wide text-display text-hull lg:col-span-7">
            Dirancang untuk kru hotel, bukan kru mesin.
          </HoistText>
          <p className="max-w-[34rem] text-lead text-ink-2 lg:col-span-5">
            Soal-soalnya diambil dari situasi kerja harian di kabin, dapur, restoran, bar, dan meja resepsionis.
            Tidak ada istilah navigasi atau kamar mesin.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div role="tablist" aria-label="Departemen" className="flex gap-2 overflow-x-auto pb-2 lg:col-span-4 lg:flex-col lg:overflow-visible lg:pb-0">
            {TEAMS.map((item, i) => {
              const on = i === active;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  id={`tab-${item.key}`}
                  aria-selected={on}
                  aria-controls="panel-departemen"
                  onClick={() => setActive(i)}
                  className={`flex min-h-[48px] shrink-0 items-center justify-between gap-4 rounded-full border px-5 text-left font-semibold transition-colors duration-200 lg:rounded-xl lg:py-4 ${
                    on ? 'border-hull bg-hull text-white' : 'border-line bg-white text-hull hover:border-signal/40 hover:bg-sky-50'
                  }`}
                >
                  <span>{item.name}</span>
                  <span className={`hidden text-sm font-medium lg:inline ${on ? 'text-sky-200' : 'text-ink-3'}`}>{item.tests}</span>
                </button>
              );
            })}
          </div>

          <div
            id="panel-departemen"
            role="tabpanel"
            aria-labelledby={`tab-${team.key}`}
            className="grid overflow-hidden rounded-3xl border border-line bg-fog lg:col-span-8 lg:grid-cols-2"
          >
            <DepartmentArt key={team.key} department={team.key} className="settle-in aspect-[8/5] lg:aspect-auto lg:h-full" />
            <div className="flex flex-col p-7 sm:p-9">
              <p className="text-sm font-semibold text-signal">{team.tests}</p>
              <h3 className="wide mt-1 text-[2rem] text-hull">{team.name}</h3>
              <p className="mt-3 text-ink-2">{team.tasks}</p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Posisi">
                {team.roles.map((role) => (
                  <li key={role} className="tag bg-white text-hull ring-1 ring-line">
                    {role}
                  </li>
                ))}
              </ul>
              <blockquote lang="en" className="mt-auto border-l-2 border-brass pl-4 pt-8 text-lg italic text-hull">
                “{team.phrase}”
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
