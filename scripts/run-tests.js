#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

console.log('🧪 Ejecutando Tests de la API de Citas Médicas\n');

// Función para ejecutar comandos
function runCommand(command, description) {
  console.log(`\n📋 ${description}`);
  console.log(`💻 Ejecutando: ${command}\n`);
  
  try {
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${description} completado exitosamente\n`);
  } catch (error) {
    console.error(`❌ Error ejecutando ${description}:`, error.message);
    process.exit(1);
  }
}

// Función para mostrar menú
function showMenu() {
  console.log('🔧 Opciones de Test:');
  console.log('1. Ejecutar todos los tests');
  console.log('2. Ejecutar tests con coverage');
  console.log('3. Ejecutar tests en modo watch');
  console.log('4. Ejecutar tests específicos');
  console.log('5. Ejecutar tests de un modelo específico');
  console.log('6. Ejecutar tests de middleware');
  console.log('7. Ejecutar tests de controladores');
  console.log('8. Ejecutar tests de utilidades');
  console.log('9. Limpiar coverage');
  console.log('0. Salir');
}

// Función para ejecutar tests específicos
function runSpecificTests() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.question('\n🔍 Ingresa el patrón de test (ej: User, auth, utils): ', (pattern) => {
    rl.close();
    
    if (pattern.trim()) {
      const command = `npx jest --testNamePattern="${pattern}" --verbose`;
      runCommand(command, `Tests que coinciden con "${pattern}"`);
    } else {
      console.log('❌ Patrón no válido');
    }
  });
}

// Función para ejecutar tests de un modelo específico
function runModelTests() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('\n📚 Modelos disponibles:');
  console.log('- User');
  console.log('- Doctor');
  console.log('- Patient');
  console.log('- Clinic');
  console.log('- Hospital');
  console.log('- Appointment');
  console.log('- Specialty');
  console.log('- Department');

  rl.question('\n🔍 Ingresa el nombre del modelo: ', (modelName) => {
    rl.close();
    
    if (modelName.trim()) {
      const command = `npx jest test/models/${modelName}.test.js --verbose`;
      runCommand(command, `Tests del modelo ${modelName}`);
    } else {
      console.log('❌ Nombre de modelo no válido');
    }
  });
}

// Función principal
function main() {
  const args = process.argv.slice(2);
  
  if (args.length > 0) {
    // Ejecutar comando directo
    const command = args.join(' ');
    runCommand(command, 'Comando personalizado');
    return;
  }

  // Mostrar menú interactivo
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  function askForOption() {
    showMenu();
    rl.question('\n🎯 Selecciona una opción (0-9): ', (option) => {
      switch (option.trim()) {
        case '1':
          runCommand('npx jest', 'Todos los tests');
          askForOption();
          break;
        case '2':
          runCommand('npx jest --coverage', 'Tests con coverage');
          askForOption();
          break;
        case '3':
          runCommand('npx jest --watch', 'Tests en modo watch');
          break;
        case '4':
          runSpecificTests();
          setTimeout(askForOption, 2000);
          break;
        case '5':
          runModelTests();
          setTimeout(askForOption, 2000);
          break;
        case '6':
          runCommand('npx jest test/middleware/ --verbose', 'Tests de middleware');
          askForOption();
          break;
        case '7':
          runCommand('npx jest test/controllers/ --verbose', 'Tests de controladores');
          askForOption();
          break;
        case '8':
          runCommand('npx jest test/utils/ --verbose', 'Tests de utilidades');
          askForOption();
          break;
        case '9':
          runCommand('rm -rf coverage', 'Limpiar coverage');
          askForOption();
          break;
        case '0':
          console.log('\n👋 ¡Hasta luego!');
          rl.close();
          process.exit(0);
          break;
        default:
          console.log('\n❌ Opción no válida. Intenta de nuevo.');
          askForOption();
          break;
      }
    });
  }

  askForOption();
}

// Manejar señales de interrupción
process.on('SIGINT', () => {
  console.log('\n\n👋 Tests interrumpidos por el usuario');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n👋 Tests terminados');
  process.exit(0);
});

// Ejecutar función principal
if (require.main === module) {
  main();
}

module.exports = { runCommand, showMenu };
