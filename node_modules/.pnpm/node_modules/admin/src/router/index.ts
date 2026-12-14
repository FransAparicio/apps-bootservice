import {
    createRouter,
    createWebHistory,
} from 'vue-router';

import AdminLayout from '../layouts/AdminLayout.vue';

import DashboardView from '../views/DashboardView.vue';
import PersonsView from '../views/PersonsView.vue';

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
            ],
        },
    ],
});

export default router;