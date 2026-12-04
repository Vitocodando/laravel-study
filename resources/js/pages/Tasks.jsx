import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const STATUS_OPTIONS = [
    { value: 'pendente', label: 'Pendente', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' },
    { value: 'em_andamento', label: 'Em andamento', badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
    { value: 'concluida', label: 'Concluída', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' },
];

const INITIAL_FORM = { title: '', description: '', status: 'pendente' };

export default function Tasks() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [form, setForm] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [feedback, setFeedback] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchTasks();
    }, []);

    async function fetchTasks() {
        setLoadingList(true);
        try {
            const { data } = await api.get('/tasks');
            setTasks(data);
        } catch {
            setFeedback({ type: 'error', text: 'Não foi possível carregar as tarefas.' });
        } finally {
            setLoadingList(false);
        }
    }

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
    }

    function startEdit(task) {
        setEditingId(task.id);
        setForm({
            title: task.title ?? '',
            description: task.description ?? '',
            status: task.status ?? 'pendente',
        });
        setErrors({});
        setFeedback(null);
    }

    function cancelEdit() {
        setEditingId(null);
        setForm(INITIAL_FORM);
        setErrors({});
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});
        setFeedback(null);

        try {
            if (editingId) {
                const { data } = await api.put(`/tasks/${editingId}`, form);
                setTasks((prev) => prev.map((t) => (t.id === editingId ? data : t)));
                setFeedback({ type: 'success', text: 'Tarefa atualizada com sucesso.' });
                setEditingId(null);
            } else {
                const { data } = await api.post('/tasks', form);
                setTasks((prev) => [data, ...prev]);
                setFeedback({ type: 'success', text: 'Tarefa criada com sucesso.' });
            }
            setForm(INITIAL_FORM);
        } catch (err) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors ?? {});
            } else {
                setFeedback({
                    type: 'error',
                    text: err.response?.data?.message || 'Erro ao salvar tarefa.',
                });
            }
        } finally {
            setSubmitting(false);
        }
    }

    async function handleStatusChange(task, newStatus) {
        try {
            const { data } = await api.put(`/tasks/${task.id}`, {
                title: task.title,
                description: task.description,
                status: newStatus,
            });
            setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
        } catch {
            setFeedback({ type: 'error', text: 'Erro ao atualizar o status da tarefa.' });
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Deseja realmente excluir esta tarefa?')) return;

        try {
            await api.delete(`/tasks/${id}`);
            setTasks((prev) => prev.filter((t) => t.id !== id));
            if (editingId === id) cancelEdit();
            setFeedback({ type: 'success', text: 'Tarefa removida com sucesso.' });
        } catch {
            setFeedback({ type: 'error', text: 'Não foi possível excluir a tarefa.' });
        }
    }

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-6">
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Tarefas</h1>
                            <div className="flex space-x-2">
                                <Link
                                    to="/dashboard"
                                    className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-md"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    to="/tasks"
                                    className="px-3 py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-md"
                                >
                                    Tarefas
                                </Link>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-700 dark:text-gray-300">Olá, {user?.name}</span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                            >
                                Sair
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {feedback && (
                    <div
                        className={`mb-6 px-4 py-3 rounded-lg border text-sm ${
                            feedback.type === 'success'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-300'
                                : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300'
                        }`}
                    >
                        {feedback.text}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Formulário */}
                    <section className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 h-fit">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            {editingId ? 'Editar tarefa' : 'Nova tarefa'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Título *
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="Ex: Estudar Sanctum"
                                    className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                        errors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                                    }`}
                                />
                                {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title[0]}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Descrição
                                </label>
                                <textarea
                                    name="description"
                                    rows={3}
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Detalhes opcionais..."
                                    className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                        errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                                    }`}
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs text-red-500">{errors.description[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Status
                                </label>
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                        errors.status ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                                    }`}
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.status && <p className="mt-1 text-xs text-red-500">{errors.status[0]}</p>}
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                                >
                                    {submitting
                                        ? 'Salvando…'
                                        : editingId
                                          ? 'Salvar alterações'
                                          : 'Criar tarefa'}
                                </button>

                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={cancelEdit}
                                        className="py-2 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Listagem */}
                    <section className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Minhas tarefas ({filteredTasks.length})
                            </h2>

                            <div className="flex flex-wrap gap-1.5">
                                <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>
                                    Todas
                                </FilterButton>
                                {STATUS_OPTIONS.map((opt) => (
                                    <FilterButton
                                        key={opt.value}
                                        active={filter === opt.value}
                                        onClick={() => setFilter(opt.value)}
                                    >
                                        {opt.label}
                                    </FilterButton>
                                ))}
                            </div>
                        </div>

                        {loadingList ? (
                            <div className="py-12 flex justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent" />
                            </div>
                        ) : filteredTasks.length === 0 ? (
                            <p className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                                Nenhuma tarefa encontrada.
                            </p>
                        ) : (
                            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredTasks.map((task) => {
                                    const statusInfo =
                                        STATUS_OPTIONS.find((s) => s.value === task.status) ?? STATUS_OPTIONS[0];
                                    return (
                                        <li key={task.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="font-medium text-gray-900 dark:text-white">
                                                        {task.title}
                                                    </h3>
                                                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusInfo.badge}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </div>
                                                {task.description && (
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                                                        {task.description}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <select
                                                    aria-label="Alterar status"
                                                    value={task.status}
                                                    onChange={(e) => handleStatusChange(task, e.target.value)}
                                                    className="px-2 py-1 text-xs rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300"
                                                >
                                                    {STATUS_OPTIONS.map((opt) => (
                                                        <option key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>

                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(task)}
                                                    className="px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(task.id)}
                                                    className="px-3 py-1 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

function FilterButton({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
        >
            {children}
        </button>
    );
}
