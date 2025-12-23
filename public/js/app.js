// URL base de la API
const API_URL = 'https://694a54461282f890d2d85601.mockapi.io/servers';

document.addEventListener('DOMContentLoaded', () => {
    const serverForm = document.getElementById('serverForm');
    const serversGrid = document.getElementById('serversGrid');
    const presupuestoInput = document.getElementById('presupuesto');
    const presupuestoError = document.getElementById('presupuestoError');
    const MAX_PRESUPUESTO = 700;

    loadServers();

    serverForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const presupuesto = parseFloat(presupuestoInput.value);
        if (presupuesto > MAX_PRESUPUESTO) {
            showError(`El presupuesto no puede superar los ${MAX_PRESUPUESTO}€`);
            return;
        }

        const formData = new FormData(serverForm);
        const serverData = {
            nombre: formData.get('nombre'),
            cpu: parseInt(formData.get('cpu')),
            ram: parseInt(formData.get('ram')),
            almacenamiento: parseInt(formData.get('almacenamiento')),
            tipoAlmacenamiento: formData.get('tipoAlmacenamiento'),
            presupuesto: presupuesto,
            fechaCreacion: new Date().toISOString()
        };

        try {
            await saveServer(serverData);
            serverForm.reset();
            loadServers();
        } catch (error) {
            console.error('Error al guardar el servidor:', error);
            alert('Error al guardar el servidor. Por favor, inténtalo de nuevo.');
        }
    });

    presupuestoInput.addEventListener('input', () => {
        const presupuesto = parseFloat(presupuestoInput.value) || 0;
        if (presupuesto > MAX_PRESUPUESTO) {
            showError(`El presupuesto no puede superar los ${MAX_PRESUPUESTO}€`);
        } else {
            hideError();
        }
    });

    function showError(message) {
        presupuestoError.textContent = message;
        presupuestoError.style.display = 'block';
        presupuestoInput.classList.add('error');
    }

    function hideError() {
        presupuestoError.style.display = 'none';
        presupuestoInput.classList.remove('error');
    }

    async function loadServers() {
        try {
            const response = await fetch(API_URL);
            const servers = await response.json();
            renderServers(servers);
        } catch (error) {
            console.error('Error al cargar los servidores:', error);
        }
    }

    async function saveServer(server) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(server),
        });
        return await response.json();
    }

    async function deleteServer(id) {
        if (!confirm('¿Estás seguro de que deseas eliminar este servidor?')) {
            return;
        }

        try {
            await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
            });
            loadServers();
        } catch (error) {
            console.error('Error al eliminar el servidor:', error);
            alert('Error al eliminar el servidor. Por favor, inténtalo de nuevo.');
        }
    }

    function renderServers(servers) {
        serversGrid.innerHTML = '';
        
        if (servers.length === 0) {
            serversGrid.innerHTML = '<p class="no-servers">No hay servidores registrados</p>';
            return;
        }

        servers.forEach(server => {
            const serverCard = document.createElement('div');
            serverCard.className = 'server-card';
            serverCard.innerHTML = `
                <div class="card-header">
                    <h3>${server.nombre}</h3>
                </div>
                <div class="card-body">
                    <ul class="specs-list">
                        <li>
                            <span class="spec-label">CPU:</span>
                            <span class="spec-value">${server.cpu} núcleos</span>
                        </li>
                        <li>
                            <span class="spec-label">RAM:</span>
                            <span class="spec-value">${server.ram} GB</span>
                        </li>
                        <li>
                            <span class="spec-label">Almacenamiento:</span>
                            <span class="spec-value">${server.almacenamiento} GB ${server.tipoAlmacenamiento}</span>
                        </li>
                        <li>
                            <span class="spec-label">Presupuesto:</span>
                            <span class="spec-value">${server.presupuesto}€</span>
                        </li>
                        <li>
                            <span class="spec-label">Fecha de creación:</span>
                            <span class="spec-value">${new Date(server.fechaCreacion).toLocaleDateString()}</span>
                        </li>
                    </ul>
                </div>
                <div class="card-footer">
                    <button class="btn-delete" data-id="${server.id}">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            `;
            serversGrid.appendChild(serverCard);
        });

        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.target.closest('.btn-delete').dataset.id;
                deleteServer(id);
            });
        });
    }
});
