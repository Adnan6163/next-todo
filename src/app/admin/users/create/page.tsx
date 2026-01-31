import UserForm from '@/components/UserForm';

export default function CreateUserPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold dark:text-white">Create New User</h1>
            <UserForm />
        </div>
    );
}
