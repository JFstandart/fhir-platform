'use client';

import { useQuery } from '@tanstack/react-query';
import { getPatientById } from '@/services/patient.service';
import { getConditionsByPatient } from '@/services/condition.service';
import { getMedicationRequestsByPatient } from '@/services/medication.service';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, MapPin, Activity, Pill, Edit2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PatientForm } from '@/components/patients/patient-form';
import { deletePatient } from '@/services/patient.service';

export default function PatientProfile() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: patient, isLoading: isLoadingPatient } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => getPatientById(id),
  });

  const { data: conditions, isLoading: isLoadingConditions } = useQuery({
    queryKey: ['conditions', id],
    queryFn: () => getConditionsByPatient(id),
  });

  const { data: medications, isLoading: isLoadingMedications } = useQuery({
    queryKey: ['medications', id],
    queryFn: () => getMedicationRequestsByPatient(id),
  });

  if (isLoadingPatient) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading patient profile...</div>;
  }

  if (!patient) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Patient not found</h2>
        <button onClick={() => router.back()} className="text-primary hover:underline">
          Go back
        </button>
      </div>
    );
  }

  const name = patient.name?.[0];
  const displayName = name ? `${name.given?.join(' ')} ${name.family}` : 'Unknown Patient';

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deletePatient(id);
      router.push('/patients');
    } catch (error) {
      console.error('Failed to delete patient:', error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => router.back()}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patient Profile</h1>
        </div>
        <div className="ml-auto flex gap-2">
          <button 
            onClick={() => setIsEditOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors text-sm font-medium"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
          <button 
            onClick={() => setIsDeleteOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Patient</DialogTitle>
            <DialogDescription>
              Update the patient's demographics.
            </DialogDescription>
          </DialogHeader>
          <PatientForm initialData={patient} onSuccess={() => setIsEditOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-400">Delete Patient</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {displayName}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-md text-sm font-medium transition-colors"
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Demographics Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 shadow-sm lg:col-span-1"
        >
          <div className="flex flex-col items-center text-center pb-6 border-b border-border">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-3xl font-bold mb-4">
              {displayName.charAt(0)}
            </div>
            <h2 className="text-xl font-bold">{displayName}</h2>
            <p className="text-muted-foreground">{patient.id}</p>
            <div className="flex gap-2 mt-4">
              <span className="px-3 py-1 bg-accent rounded-full text-xs font-medium text-accent-foreground capitalize">
                {patient.gender || 'Unknown'}
              </span>
              <span className="px-3 py-1 bg-accent rounded-full text-xs font-medium text-accent-foreground">
                {patient.birthDate || 'No DOB'}
              </span>
            </div>
          </div>
          
          <div className="pt-6 space-y-4">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Contact Info</p>
                <p className="text-sm text-muted-foreground">
                  {patient.telecom?.[0]?.value || 'No phone number on record'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Address</p>
                <p className="text-sm text-muted-foreground">
                  {patient.address?.[0]?.line?.[0] || 'No address on record'}
                  {patient.address?.[0]?.city ? `, ${patient.address[0].city}` : ''}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Clinical Data Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Conditions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-bold">Active Conditions</h3>
            </div>
            <div className="space-y-3">
              {isLoadingConditions ? (
                <div className="h-12 bg-muted animate-pulse rounded-lg" />
              ) : conditions && conditions.length > 0 ? (
                conditions.map((condition) => (
                  <div key={condition.id} className="flex justify-between items-center p-3 rounded-lg bg-muted/30 border border-border/50">
                    <span className="font-medium">
                      {condition.code?.coding?.[0]?.display || condition.code?.text || 'Unknown Condition'}
                    </span>
                    <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                      {condition.clinicalStatus?.coding?.[0]?.code || 'active'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No conditions recorded.</p>
              )}
            </div>
          </motion.div>

          {/* Medications */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <Pill className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-bold">Medications</h3>
            </div>
            <div className="space-y-3">
              {isLoadingMedications ? (
                <div className="h-12 bg-muted animate-pulse rounded-lg" />
              ) : medications && medications.length > 0 ? (
                medications.map((medication) => (
                  <div key={medication.id} className="flex justify-between items-center p-3 rounded-lg bg-muted/30 border border-border/50">
                    <span className="font-medium">
                      {medication.medicationCodeableConcept?.coding?.[0]?.display || medication.medicationCodeableConcept?.text || 'Unknown Medication'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {medication.authoredOn || 'Unknown date'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No medications recorded.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
