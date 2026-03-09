const inputMonto = document.getElementById("monto");
const selectMoneda = document.getElementById("moneda");
const btnBuscar = document.getElementById("btn-buscar");
const resultadoTexto = document.getElementById("resultado");
const errorMsg = document.getElementById("error-message");
const chartContainer = document.querySelector(".chart-container");
const ctx = document.getElementById("historial-chart").getContext("2d");

let myChart = null;

async function getDivisas() {
    try {
        const res = await fetch("https://mindicador.cl/api");
        if (!res.ok) throw new Error("No se pudo obtener la información base.");
        return await res.json();
    } catch (error) {
        mostrarError("Error al conectar con la API: verifique su conexión a internet u origen del error.");
        throw error;
    }
}

async function renderChart(codigoMoneda) {
    try {
        const res = await fetch(`https://mindicador.cl/api/${codigoMoneda}`);
        if (!res.ok) throw new Error("No se pudo obtener el historial.");
        const data = await res.json();

        const ultimos10Dias = data.serie.slice(0, 10).reverse();

        const labels = ultimos10Dias.map(dia => dia.fecha.split('T')[0]);
        const valores = ultimos10Dias.map(dia => dia.valor);

        if (myChart) {
            myChart.destroy();
        }

        myChart = new Chart(ctx, {
            type: "line",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: `Historial últimos 10 días (${codigoMoneda})`,
                        data: valores,
                        borderColor: "#4361ee",
                        backgroundColor: "#4361ee",
                        borderWidth: 2,
                        pointRadius: 3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });

        chartContainer.style.display = "block";
    } catch (error) {
        mostrarError("No se pudo generar el gráfico asociado a esa moneda.");
    }
}

btnBuscar.addEventListener("click", async () => {
    const monto = parseFloat(inputMonto.value);
    const monedaElegida = selectMoneda.value;

    ocultarError();
    resultadoTexto.textContent = "Cargando...";

    if (isNaN(monto) || monto <= 0 || monedaElegida === "") {
        mostrarError("Debe ingresar un monto válido y seleccionar una moneda.");
        resultadoTexto.textContent = "Resultado: $0.00";
        chartContainer.style.display = "none";
        return;
    }

    try {
        const data = await getDivisas();
        const valorDivisaActual = data[monedaElegida].valor;
        const valorConvertido = monto / valorDivisaActual;

        resultadoTexto.textContent = `Resultado: $${valorConvertido.toFixed(2)}`;

        await renderChart(monedaElegida);

    } catch (error) {
        resultadoTexto.textContent = "Resultado: $0.00";
        chartContainer.style.display = "none";
    }
});

function mostrarError(mensaje) {
    errorMsg.textContent = mensaje;
    errorMsg.classList.remove("hidden");
}

function ocultarError() {
    errorMsg.textContent = "";
    errorMsg.classList.add("hidden");
}
