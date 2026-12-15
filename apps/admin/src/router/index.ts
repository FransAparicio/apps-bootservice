import {
    createRouter,
    createWebHistory,
} from 'vue-router';

import AdminLayout from '../layouts/AdminLayout.vue';

import DashboardView from '../views/DashboardView.vue';
import PersonsView from '../views/PersonsView.vue';
import CompaniesView from '../views/CompaniesView.vue';
import BranchesView from '../views/BranchesView.vue';
import UsersView from '../views/UsersView.vue';

const router = createRouter({

    history: createWebHistory(),

    routes: [
        {
            path: '/',
            component: AdminLayout,

            children: [
                {
                    path: '',
                    redirect: '/dashboard',
                },
                {
                    path: 'dashboard',
                    name: 'dashboard',
                    component: DashboardView,
                    meta: {
                        title: 'Dashboard',
                    },
                },
                {
                    path: 'persons',
                    name: 'persons',
                    component: PersonsView,
                    meta: {
                        title: 'Gestión de personas',
                    },
                },
                {
                    path: 'companies',
                    name: 'companies',
                    component: CompaniesView,
                    meta: {
                        title: 'Gestión de empresas',
                    },
                },
                {
                    path: 'branches',
                    name: 'branches',
                    component: BranchesView,
                    meta: {
                        title: 'Gestión de sucursales',
                    },
                },
                {
                    path: 'users',
                    name: 'users',
                    component: UsersView,
                    meta: {
                        title: 'Gestión de usuarios',
                    },
                },
            ],
        },
    ],
});

export default router;
