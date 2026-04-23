'use client';

import { useQuery } from '@tanstack/react-query';
import { getPatients } from '@/services/patient.service';
import { Activity, Users, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { data: patients, isLoading, isError } = useQuery({
    queryKey: ['patients'],
    queryFn: getPatients,
  });

  const stats = [
    { name: 'Total Patients', value: patients?.length || 0, icon: Users, color: 'text-blue-500' },
    { name: 'Active Encounters', value: 0, icon: Activity, color: 'text-green-500' },
    { name: 'Critical Alerts', value: 0, icon: AlertCircle, color: 'text-destructive' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to the FHIR Healthcare Platform. Here is a summary of your clinical data.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                {isLoading ? (
                  <div className="h-8 w-16 bg-muted animate-pulse rounded mt-2" />
                ) : (
                  <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
                )}
              </div>
              <div className={`p-3 rounded-full bg-background/80 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {isError && (
        <div className="p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive">
          Failed to load patient data from the FHIR API. Make sure the backend is running.
        </div>
      )}

      <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 shadow-sm">
        <h3 className="text-xl font-semibold mb-4">Recent Patients</h3>
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  <div className="h-3 w-24 bg-muted animate-pulse rounded" />
                </div>
              </div>
            ))
          ) : patients && patients.length > 0 ? (
            patients.slice(0, 5).map((patient) => {
              const name = patient.name?.[0];
              const displayName = name ? `${name.given?.join(' ')} ${name.family}` : 'Unknown Patient';
              
              return (
                <div key={patient.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {displayName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{displayName}</p>
                      <p className="text-sm text-muted-foreground">ID: {patient.id}</p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {patient.gender || 'Unknown'} • {patient.birthDate || 'Unknown'}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-muted-foreground">No patients found in the system.</p>
          )}
        </div>
      </div>
    </div>
  );
}
