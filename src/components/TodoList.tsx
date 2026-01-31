'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineCheckCircle, HiOutlineExclamationCircle } from 'react-icons/hi';

interface Todo {
    id: number;
    title: string;
    completed: boolean;
    created_at: string;
}

export default function TodoList() {
    const router = useRouter();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [newTodo, setNewTodo] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const res = await fetch('/api/todos');
            const data = await res.json();
            if (res.ok) {
                setTodos(data);
            }
        } catch (err) {
            console.error('Failed to fetch todos');
        } finally {
            setLoading(false);
        }
    };

    const handleAddTodo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTodo.trim()) return;

        setSubmitting(true);
        setError('');

        try {
            const res = await fetch('/api/todos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newTodo }),
            });

            if (res.ok) {
                const addedTodo = await res.json();
                setTodos([addedTodo, ...todos]);
                setNewTodo('');
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.message || 'Failed to add todo');
            }
        } catch (err) {
            setError('An error occurred');
        } finally {
            setSubmitting(false);
        }
    };

    const toggleTodo = async (id: number, completed: boolean) => {
        try {
            const res = await fetch(`/api/todos/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: !completed }),
            });

            if (res.ok) {
                setTodos(todos.map(t => t.id === id ? { ...t, completed: !completed } : t));
                router.refresh();
            }
        } catch (err) {
            console.error('Failed to toggle todo');
        }
    };

    const deleteTodo = async (id: number) => {
        try {
            const res = await fetch(`/api/todos/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setTodos(todos.filter(t => t.id !== id));
                router.refresh();
            }
        } catch (err) {
            console.error('Failed to delete todo');
        }
    };

    if (loading) {
        return (
            <div className="flex animate-pulse flex-col space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-14 rounded-xl bg-gray-100 dark:bg-zinc-800" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Add Todo Form */}
            <form onSubmit={handleAddTodo} className="flex gap-2">
                <input
                    type="text"
                    placeholder="What needs to be done?"
                    className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-black focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    disabled={submitting}
                />
                <button
                    type="submit"
                    disabled={submitting || !newTodo.trim()}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-blue-500/40 active:scale-95 disabled:bg-blue-400"
                >
                    <HiOutlinePlus className="h-5 w-5" />
                    Add
                </button>
            </form>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/10 dark:text-red-400">
                    <HiOutlineExclamationCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {/* Todo List */}
            <div className="space-y-3">
                {todos.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-gray-100 bg-gray-50/50 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                        <p className="text-gray-500 dark:text-gray-400 font-medium">No tasks found. Start by adding one above!</p>
                    </div>
                ) : (
                    todos.map((todo) => (
                        <div
                            key={todo.id}
                            className={`group flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-blue-100 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-900/30 ${todo.completed ? 'opacity-75' : ''
                                }`}
                        >
                            <div className="flex flex-1 items-center gap-4">
                                <button
                                    onClick={() => toggleTodo(todo.id, todo.completed)}
                                    className={`flex-shrink-0 transition-colors ${todo.completed ? 'text-green-500' : 'text-gray-300 hover:text-blue-500'
                                        }`}
                                >
                                    {todo.completed ? (
                                        <HiOutlineCheckCircle className="h-6 w-6 text-green-500" />
                                    ) : (
                                        <div className="h-5 w-5 rounded-full border-2 border-gray-300 group-hover:border-blue-500 transition-colors" />
                                    )}
                                </button>
                                <span
                                    className={`text-lg font-medium transition-all ${todo.completed
                                        ? 'text-gray-400 line-through dark:text-gray-500'
                                        : 'text-gray-700 dark:text-gray-200'
                                        }`}
                                >
                                    {todo.title}
                                </span>
                            </div>
                            <button
                                onClick={() => deleteTodo(todo.id)}
                                className="opacity-0 transition-all group-hover:opacity-100 text-red-400 hover:text-red-600 dark:text-red-900/50 dark:hover:text-red-400"
                                title="Delete task"
                            >
                                <HiOutlineTrash className="h-5 w-5" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
