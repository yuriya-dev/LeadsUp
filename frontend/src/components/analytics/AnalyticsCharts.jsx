import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- 1. Grafik Bar: Monthly Deposits ---
export const MonthlyDepositsChart = ({ data }) => (
  <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200">
    <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-3 sm:mb-4">Nasabah Deposito Bulanan (Jan - Des)</h2>
    <div className="w-full h-64 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip contentStyle={{ fontSize: '12px' }} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="amount" fill="#3b82f6" name="Jumlah Nasabah" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

// --- 2. Grafik Line: Conversion Rate ---
export const ConversionRateChart = ({ data }) => (
  <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200">
    <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-3 sm:mb-4">Konversi Sales Per Bulan (%)</h2>
    <div className="w-full h-64 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip contentStyle={{ fontSize: '12px' }} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Line type="monotone" dataKey="rate" stroke="#10b981" strokeWidth={2} name="Conversion Rate (%)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
);

// --- 3. Grafik Horizontal Bar: Professions ---
export const ProfessionChart = ({ data }) => (
  <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200">
    <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-3 sm:mb-4">Profesi Terbanyak Berlangganan</h2>
    <div className="w-full h-64 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" tick={{ fontSize: 10 }} />
          <YAxis dataKey="profession" type="category" width={70} tick={{ fontSize: 9 }} />
          <Tooltip contentStyle={{ fontSize: '12px' }} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="count" fill="#8b5cf6" name="Jumlah Nasabah" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

// --- 4. Grafik Pie: Rejection/Interest Reasons ---
export const RejectionChart = ({ data }) => (
  <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200">
    {/* Judul bisa dinamis atau diatur parent, di sini kita biarkan default atau kosong jika parent menghandle */}
    <div className="w-full h-64 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            labelLine={false}
            // PERBAIKAN DI SINI:
            // Sebelumnya: label={({ value }) => `${value}%`} <- Ini salah karena menampilkan jumlah data (count)
            // Sekarang: Menggunakan 'percent' yang dihitung otomatis oleh Recharts
            label={({ percent }) => `${(percent * 100).toFixed(1)}%`}
            outerRadius={window.innerWidth < 640 ? 60 : 80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ fontSize: '12px' }} 
            formatter={(value, name) => [value + " Leads", name]} // Tooltip menampilkan jumlah asli
          />
          <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
);