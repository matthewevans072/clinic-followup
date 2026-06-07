import AddPatientForm from '@/components/add-patient-form'

export default function NewPatientPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Add patient</h1>
      <AddPatientForm />
    </div>
  )
}
