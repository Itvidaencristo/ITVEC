/**
 * Calculadora oficial de matrícula y descuentos (ITVEC 2027).
 * Reglas tomadas de la sección 2 del documento base:
 * - Matrícula base: $240.000 COP
 * - Personal Modalidad 1 (pago único hasta 10 feb 2027): 20% dto -> $192.000
 * - Personal Modalidad 2 (4 cuotas feb-may 2027): $60.000/mes -> $240.000 total
 * - Grupo familiar (2+ personas) Modalidad 1 (pago único hasta 10 feb 2027): 30% dto -> $168.000/persona
 * - Grupo familiar (2+ personas) Modalidad 2 (4 cuotas feb-may 2027): 20% dto -> $48.000/mes/persona ($192.000 total)
 */

import { APP_CONFIG } from '../config.js';

export function formatCOP(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor);
}

export function calcularCostosMatricula({ tipoInscripcion, modalidadPago, cantidadPersonas }) {
  const rawPersonas = Number(cantidadPersonas) || 2;
  const personas = tipoInscripcion === 'grupo_familiar'
    ? Math.min(15, Math.max(2, Math.floor(rawPersonas)))
    : 1;
  const esFamiliar = tipoInscripcion === 'grupo_familiar';
  const esPagoUnico = modalidadPago === 'pago_unico';

  // Verificar si ya pasó la fecha límite de matrícula con descuento (cierreMatriculas)
  const cierreIso = APP_CONFIG?.instituto?.cohorteActiva?.cierreMatriculas || '2027-02-10';
  const hoyIso = new Date().toISOString().slice(0, 10);
  const fueraDePlazo = hoyIso > cierreIso;

  let descuentoPorcentaje = 0;
  let valorSemestrePorPersona = 240000;
  let valorCuotaMensualPorPersona = 60000;

  if (!esFamiliar && esPagoUnico) {
    descuentoPorcentaje = 20;
    valorSemestrePorPersona = 192000;
    valorCuotaMensualPorPersona = 192000;
  } else if (!esFamiliar && !esPagoUnico) {
    descuentoPorcentaje = 0;
    valorSemestrePorPersona = 240000;
    valorCuotaMensualPorPersona = 60000;
  } else if (esFamiliar && esPagoUnico) {
    descuentoPorcentaje = 30;
    valorSemestrePorPersona = 168000;
    valorCuotaMensualPorPersona = 168000;
  } else {
    // Grupo familiar + mensual
    descuentoPorcentaje = 20;
    valorSemestrePorPersona = 192000;
    valorCuotaMensualPorPersona = 48000;
  }

  const totalSemestre = valorSemestrePorPersona * personas;
  const totalAPagarAhora = esPagoUnico
    ? totalSemestre
    : valorCuotaMensualPorPersona * personas;

  return {
    personas,
    esFamiliar,
    esPagoUnico,
    descuentoPorcentaje,
    valorSemestrePorPersona,
    valorCuotaMensualPorPersona,
    totalSemestre,
    totalAPagarAhora,
    fueraDePlazo,
    etiquetaModalidad: esPagoUnico
      ? 'Modalidad 1: Pago único (hasta 10 de febrero de 2027)'
      : 'Modalidad 2: 4 cuotas mensuales (febrero a mayo de 2027)',
  };
}
