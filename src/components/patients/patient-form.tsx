"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Patient } from "@/types/fhir";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPatient, updatePatient } from "@/services/patient.service";

const patientSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  gender: z.enum(["male", "female", "other", "unknown"]),
  birthDate: z.string().min(1, "Birth date is required"),
  phone: z.string().optional(),
  city: z.string().optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

interface PatientFormProps {
  initialData?: Patient | null;
  onSuccess: () => void;
}

export function PatientForm({ initialData, onSuccess }: PatientFormProps) {
  const queryClient = useQueryClient();

  // Map FHIR data to form default values
  const defaultValues: Partial<PatientFormValues> = {
    firstName: initialData?.name?.[0]?.given?.[0] || "",
    lastName: initialData?.name?.[0]?.family || "",
    gender: (initialData?.gender as any) || "unknown",
    birthDate: initialData?.birthDate || "",
    phone: initialData?.telecom?.find((t) => t.system === "phone")?.value || "",
    city: initialData?.address?.[0]?.city || "",
  };

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues,
  });

  const mutation = useMutation({
    mutationFn: async (values: PatientFormValues) => {
      // Map form values back to FHIR standard
      const fhirPatient: Partial<Patient> = {
        resourceType: "Patient",
        id: initialData?.id || crypto.randomUUID(),
        active: true,
        name: [
          {
            use: "official",
            family: values.lastName,
            given: [values.firstName],
            text: `${values.firstName} ${values.lastName}`,
          },
        ],
        gender: values.gender as any,
        birthDate: values.birthDate,
        telecom: values.phone ? [{ system: "phone", value: values.phone, use: "mobile" }] : [],
        address: values.city ? [{ city: values.city }] : [],
      };

      if (initialData?.id) {
        return updatePatient(initialData.id, fhirPatient);
      } else {
        return createPatient(fhirPatient);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      if (initialData?.id) {
        queryClient.invalidateQueries({ queryKey: ["patient", initialData.id] });
      }
      onSuccess();
    },
  });

  const onSubmit = (values: PatientFormValues) => {
    mutation.mutate(values);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">First Name</label>
          <input
            {...form.register("firstName")}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="John"
          />
          {form.formState.errors.firstName && (
            <p className="text-xs text-red-400">{form.formState.errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Last Name</label>
          <input
            {...form.register("lastName")}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Doe"
          />
          {form.formState.errors.lastName && (
            <p className="text-xs text-red-400">{form.formState.errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Gender</label>
          <select
            {...form.register("gender")}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="unknown" className="bg-zinc-900">Unknown</option>
            <option value="male" className="bg-zinc-900">Male</option>
            <option value="female" className="bg-zinc-900">Female</option>
            <option value="other" className="bg-zinc-900">Other</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Birth Date</label>
          <input
            type="date"
            {...form.register("birthDate")}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          {form.formState.errors.birthDate && (
            <p className="text-xs text-red-400">{form.formState.errors.birthDate.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Phone</label>
          <input
            {...form.register("phone")}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="555-0123"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">City</label>
          <input
            {...form.register("city")}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="New York"
          />
        </div>
      </div>

      <div className="pt-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={onSuccess}
          className="rounded-md px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
          disabled={mutation.isPending}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Saving..." : initialData ? "Update Patient" : "Create Patient"}
        </button>
      </div>
      
      {mutation.isError && (
        <p className="text-sm text-red-400 text-center mt-2">
          {mutation.error.message || "An error occurred while saving."}
        </p>
      )}
    </form>
  );
}
