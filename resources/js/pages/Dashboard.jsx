import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Dashboard() {
    const { user, logout, loading } = useAuth();
    const [stats, setStats] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        if (user) {
            // You can fetch additional dashboard data here
            // For now, we'll just show user info
        }
    }, [user]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-6">
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                            <div className="flex space-x-2">
                                <Link
                                    to="/dashboard"
                                    className="px-3 py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-md"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    to="/tasks"
                                    className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-md"
                                >
                                    Tarefas
                                </Link>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                Olá, {user.name}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:bg-red-500 dark:hover:bg-red-600"
                            >
                                Sair
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Informações do Usuário</h3>
                        <dl className="space-y-3 text-sm">
                            <div>
                                <dt className="text-gray-500 dark:text-gray-400">Nome</dt>
                                <dd className="text-gray-900 dark:text-white font-medium">{user.name}</dd>
                            </div>
                            <div>
                                <dt className="text-gray-500 dark:text-gray-400">Email</dt>
                                <dd className="text-gray-900 dark:text-white font-medium">{user.email}</dd>
                            </div>
                            <div>
                                <dt className="text-gray-500 dark:text-gray-400">ID</dt>
                                <dd className="text-gray-900 dark:text-white font-medium font-mono">#{user.id}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Estatísticas</h3>
                        <dl className="space-y-3 text-sm">
                            <div>
                                <dt className="text-gray-500 dark:text-gray-400">Conta criada em</dt>
                                <dd className="text-gray-900 dark:text-white font-medium">
                                    {user.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : 'N/A'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-gray-500 dark:text-gray-400">Última atualização</dt>
                                <dd className="text-gray-900 dark:text-white font-medium">
                                    {user.updated_at ? new Date(user.updated_at).toLocaleDateString('pt-BR') : 'N/A'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-gray-500 dark:text-gray-400">Email verificado</dt>
                                <dd className="text-gray-900 dark:text-white font-medium">
                                    {user.email_verified_at ? 'Sim' : 'Não'}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Ações Rápidas</h3>
                        <div className="space-y-2">
                            <Link
                                to="/tasks"
                                className="block w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors text-left"
                            >
                                Gerenciar Tarefas
                            </Link>
                            <button
                                onClick={() => api.get('/me').then(r => console.log(r.data))}
                                className="w-full px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors text-left"
                            >
                                Atualizar Perfil
                            </button>
                            <button
                                className="w-full px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-left"
                            >
                                Configurações
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-lg font-medium text-gray-900 dark:text-white">Detalhes da Conta (JSON)</h2>
                    </div>
                    <div className="p-6 overflow-x-auto">
                        <pre className="text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900 p-4 rounded-md font-mono whitespace-pre-wrap">
                            {JSON.stringify(user, null, 2)}
                        </pre>
                    </div>
                </div>
            </main>
        </div>
    );
}