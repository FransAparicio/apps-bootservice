import { exportCompanyKardex } from './src/utils/companyKardex.ts';

let written = '';

const fakeWindow = {
    document: {
        write: (html: string) => {
            written = html;
        },
        close: () => undefined,
    },
    focus: () => undefined,
};

(globalThis as unknown as { window: unknown }).window = {
    open: () => fakeWindow,
};

const company = {
    id: 'c1',
    code: 'CH',
    legalName: 'CHUPITOS STORE SRL',
    tradeName: 'Chupitos Store',
    taxId: '7254652017',
    email: 'ch.store@gmail.com',
    phone: '73454005',
    address: 'b./Fatima, av. la paz esq. delfin pino',
    isActive: true,
    createdAt: '2026-12-14T05:00:48.833Z',
    updatedAt: '2026-12-14T05:00:48.833Z',
};

const branches = [
    {
        id: 'b1',
        companyId: 'c1',
        code: 'SUC-01',
        name: 'Sucursal Centro',
        address: 'Av. La Paz',
        phone: '70000001',
        email: 'centro@chupitos.com',
        isActive: true,
        createdAt: '2026-12-14T05:00:48.833Z',
        updatedAt: '2026-12-14T05:00:48.833Z',
    },
    {
        id: 'b2',
        companyId: 'c1',
        code: 'SUC-02',
        name: 'Sucursal <Norte>',
        address: null,
        phone: null,
        email: null,
        isActive: false,
        createdAt: '2026-12-14T05:00:48.833Z',
        updatedAt: '2026-12-14T05:00:48.833Z',
    },
];

exportCompanyKardex(company, branches as never);

console.log('length', written.length);
console.log('has title', written.includes('Kardex de empresa'));
console.log('has legalName', written.includes('CHUPITOS STORE SRL'));
console.log('has branch', written.includes('Sucursal Centro'));
console.log('escaped branch', written.includes('Sucursal &lt;Norte&gt;'));
console.log('counts', written.includes('2 registradas'));
console.log('print', written.includes('window.print()'));
