import assert from 'node:assert/strict'
import test from 'node:test'
import { construirEncabezadoMenu, filtrarComandosOcultos } from '../lib/menu-categories.js'

test('menú premium: oculta comandos en filas personalizadas y tablas', () => {
  const texto = [
    'ping          {ping}',
    '│ rol         {rol}',
    '• .code       crear código',
    '*info*        información',
    '> `#dona`     donar',
    'actualizar    visible',
    'pingpong      no se oculta',
    'El comando ping sigue en una frase',
  ].join('\n')
  const salida = filtrarComandosOcultos(texto, {
    comandosOcultos: new Set(['ping', 'rol', 'code', 'info', 'dona']),
    usedPrefix: '.',
  })

  assert.doesNotMatch(salida, /^ping\s+\{ping\}/m)
  assert.doesNotMatch(salida, /│ rol/)
  assert.doesNotMatch(salida, /\.code/)
  assert.doesNotMatch(salida, /\*info\*/)
  assert.doesNotMatch(salida, /#dona/)
  assert.match(salida, /actualizar    visible/)
  assert.match(salida, /pingpong      no se oculta/)
  assert.match(salida, /El comando ping sigue en una frase/)
})

test('menú premium: sin comandos ocultos no toca el texto', () => {
  const texto = 'ping {ping}\nrol {rol}'
  assert.equal(
    filtrarComandosOcultos(texto, { comandosOcultos: new Set() }),
    texto
  )
})

test('menú premium: el encabezado personalizado también filtra los ocultos', () => {
  const ctx = {
    lang: 'es',
    usedPrefix: '.',
    nombreBot: 'PAIN BOT',
    tipo: 'Sub Bot',
    comandosOcultos: new Set(['code', 'info', 'update', 'subme', 'dona']),
    textos: {
      texto: [
        '*PAIN BOT*',
        'code          crear código',
        'info          información',
        'ping          {ping}',
        'subme         menú',
        'dona          donar',
      ].join('\n'),
    },
  }
  const salida = construirEncabezadoMenu({ sender: '573001112233@s.whatsapp.net' }, ctx)
  assert.doesNotMatch(salida, /^code/m)
  assert.doesNotMatch(salida, /^info/m)
  assert.doesNotMatch(salida, /^update/m)
  assert.doesNotMatch(salida, /^subme/m)
  assert.doesNotMatch(salida, /^dona/m)
  assert.match(salida, /^\*PAIN BOT\*/m)
  assert.match(salida, /^ping/m)
})

test('menú premium: no confunde comandos con prefijos ni sufijos', () => {
  const texto = [
    '`#code` crear',
    'código visible',
    'codex visible',
    'recodificar visible',
  ].join('\n')
  const salida = filtrarComandosOcultos(texto, {
    comandosOcultos: new Set(['code']),
    usedPrefix: '.',
  })
  assert.doesNotMatch(salida, /#code/)
  assert.match(salida, /código visible/)
  assert.match(salida, /codex visible/)
  assert.match(salida, /recodificar visible/)
})
