import UserForm from '@/components/UserForm';

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold dark:text-white">Edit User</h1>
            <UserForm id={id} />
        </div>
    );
}
