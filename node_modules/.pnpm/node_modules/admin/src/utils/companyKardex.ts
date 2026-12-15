import type { Branch } from '../types/branch';
import type { Company } from '../types/company';

function escapeHtml(value: string | null | undefined): string {
    if (!value) return '—';

    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatMoment(value: string | null | undefined): string {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function buildBranchRow(branch: Branch, index: number): string {
    return `
        <tr>
            <td class="num">${index + 1}</td>
            <td>
                <span class="code">${escapeHtml(branch.code)}</span>
                <span class="name">${escapeHtml(branch.name)}</span>
            </td>
            <td>${escapeHtml(branch.phone)}</td>
            <td>${escapeHtml(branch.email)}</td>
            <td>${escapeHtml(branch.address)}</td>
            <td class="center">
                <span class="status ${branch.isActive ? 'on' : 'off'}">
                    ${branch.isActive ? 'Activa' : 'Inactiva'}
                </span>
            </td>
        </tr>
    `;
}

/**
 * Abre una ficha imprimible (kardex) de la empresa con su listado de sucursales.
 * El navegador permite guardarla como PDF desde el diálogo de impresión.
 */
export function exportCompanyKardex(
    company: Company,
    branches: Branch[],
): void {
    const win = window.open('', '_blank', 'width=900,height=1000');

    if (!win) {
        throw new Error(
            'El navegador bloqueó la ventana emergente. Permite las ventanas emergentes para exportar el kardex.',
        );
    }

    const activeBranches = branches.filter((branch) => branch.isActive).length;

    const rows = branches.length
        ? branches.map(buildBranchRow).join('')
        : `<tr><td colspan="6" class="empty">La empresa no tiene sucursales registradas.</td></tr>`;

    const generatedAt = formatMoment(new Date().toISOString());

    win.document.write(`<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8" />
    <title>Kardex · ${escapeHtml(company.legalName)}</title>
    <style>
        * { box-sizing: border-box; }

        body {
            margin: 0;
            padding: 28px 32px 40px;
            font-family: "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            font-size: 11px;
        }

        @page { size: A4; margin: 14mm; }

        @media print {
            body { padding: 0; }
            .no-print { display: none !important; }
        }

        .bar {
            height: 6px;
            border-radius: 999px;
            background: linear-gradient(90deg, #0c6444, #34d399 55%, #e8bf5e);
        }

        header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 24px;
            margin-top: 20px;
            padding-bottom: 16px;
            border-bottom: 1px solid #e2e8f0;
        }

        .eyebrow {
            font-size: 9px;
            font-weight: 800;
            letter-spacing: 0.18em;
            text-transform: uppercase;
            color: #64748b;
        }

        h1 {
            margin: 6px 0 2px;
            font-size: 22px;
            letter-spacing: -0.02em;
        }

        .trade { color: #475569; font-size: 12px; }

        .badges { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }

        .badge {
            display: inline-block;
            padding: 4px 9px;
            border-radius: 999px;
            border: 1px solid #e2e8f0;
            font-size: 9px;
            font-weight: 700;
            color: #334155;
        }

        .badge.on { border-color: #a7f3d0; background: #ecfdf5; color: #047857; }
        .badge.off { border-color: #fecdd3; background: #fff1f2; color: #be123c; }

        .brand {
            text-align: right;
            font-size: 10px;
            color: #64748b;
            line-height: 1.6;
        }

        .brand strong {
            display: block;
            font-size: 15px;
            color: #0c6444;
            letter-spacing: -0.01em;
        }

        .grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 10px;
            margin: 18px 0 22px;
        }

        .cell {
            border: 1px solid #e9eef4;
            border-radius: 10px;
            padding: 9px 11px;
            background: #fbfdfc;
        }

        .cell span {
            display: block;
            font-size: 8.5px;
            font-weight: 800;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #94a3b8;
        }

        .cell p { margin: 4px 0 0; font-size: 11px; font-weight: 600; color: #1e293b; word-break: break-word; }

        h2 {
            margin: 0 0 8px;
            font-size: 13px;
            letter-spacing: 0.01em;
        }

        .section-head {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 8px;
        }

        .section-head p { margin: 0; font-size: 10px; color: #64748b; }

        table { width: 100%; border-collapse: collapse; }

        thead th {
            padding: 8px 9px;
            text-align: left;
            font-size: 8.5px;
            font-weight: 800;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: #64748b;
            background: #f8fafc;
            border-top: 1px solid #e2e8f0;
            border-bottom: 1px solid #e2e8f0;
        }

        tbody td {
            padding: 8px 9px;
            font-size: 10px;
            color: #334155;
            border-bottom: 1px solid #eef2f6;
            vertical-align: top;
        }

        tbody tr:nth-child(even) td { background: #fcfdfc; }

        .num { color: #94a3b8; font-weight: 700; width: 26px; }

        .code {
            display: inline-block;
            margin-right: 6px;
            padding: 2px 6px;
            border-radius: 5px;
            background: #f1f5f9;
            font-size: 8.5px;
            font-weight: 800;
            color: #475569;
        }

        .name { font-weight: 700; color: #0f172a; }

        .center { text-align: center; }

        .status {
            display: inline-block;
            padding: 2px 7px;
            border-radius: 999px;
            font-size: 8.5px;
            font-weight: 800;
        }

        .status.on { background: #ecfdf5; color: #047857; }
        .status.off { background: #fff1f2; color: #be123c; }

        .empty { padding: 18px; text-align: center; color: #94a3b8; font-size: 10.5px; }

        footer {
            margin-top: 22px;
            padding-top: 12px;
            border-top: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            gap: 16px;
            font-size: 9px;
            color: #94a3b8;
        }

        .actions { margin-top: 24px; text-align: right; }

        .actions button {
            padding: 10px 18px;
            border: 0;
            border-radius: 10px;
            background: #0c6444;
            color: #ffffff;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
        }

        .actions button:hover { background: #10905f; }
    </style>
</head>
<body>
    <div class="bar"></div>

    <header>
        <div>
            <div class="eyebrow">Kardex de empresa</div>
            <h1>${escapeHtml(company.legalName)}</h1>
            <div class="trade">${escapeHtml(company.tradeName)}</div>

            <div class="badges">
                <span class="badge ${company.isActive ? 'on' : 'off'}">
                    ${company.isActive ? 'Activa' : 'Inactiva'}
                </span>
                <span class="badge">Código ${escapeHtml(company.code)}</span>
                <span class="badge">NIT ${escapeHtml(company.taxId)}</span>
            </div>
        </div>

        <div class="brand">
            <strong>BootService</strong>
            Sistema empresarial<br />
            Generado el ${generatedAt}
        </div>
    </header>

    <section class="grid">
        <div class="cell">
            <span>Correo electrónico</span>
            <p>${escapeHtml(company.email)}</p>
        </div>
        <div class="cell">
            <span>Teléfono</span>
            <p>${escapeHtml(company.phone)}</p>
        </div>
        <div class="cell">
            <span>Dirección</span>
            <p>${escapeHtml(company.address)}</p>
        </div>
        <div class="cell">
            <span>Registrada el</span>
            <p>${formatMoment(company.createdAt)}</p>
        </div>
        <div class="cell">
            <span>Última actualización</span>
            <p>${formatMoment(company.updatedAt)}</p>
        </div>
        <div class="cell">
            <span>Sucursales</span>
            <p>${branches.length} registradas · ${activeBranches} activas</p>
        </div>
    </section>

    <section>
        <div class="section-head">
            <h2>Sucursales de la empresa</h2>
            <p>${branches.length} registro(s)</p>
        </div>

        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>Sucursal</th>
                    <th>Teléfono</th>
                    <th>Correo</th>
                    <th>Dirección</th>
                    <th class="center">Estado</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    </section>

    <footer>
        <span>Kardex generado desde el panel administrativo de BootService.</span>
        <span>${escapeHtml(company.code)} · ${generatedAt}</span>
    </footer>

    <div class="actions no-print">
        <button type="button" onclick="window.print()">Guardar como PDF</button>
    </div>

    <script>
        window.addEventListener('load', function () {
            window.setTimeout(function () { window.print(); }, 250);
        });
    <\/script>
</body>
</html>`);

    win.document.close();
    win.focus();
}
