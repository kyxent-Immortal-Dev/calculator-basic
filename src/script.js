/**
 * Clase Calculadora - Maneja la lógica y operaciones de una calculadora básica
 */
class Calculadora {
    /**
     * Constructor de la clase Calculadora
     * @param {HTMLElement} valorPrevioTextElement - Elemento HTML que muestra el valor previo
     * @param {HTMLElement} valorActualTextElement - Elemento HTML que muestra el valor actual
     */
    constructor(valorPrevioTextElement, valorActualTextElement) {
        // Almacena referencias a los elementos del DOM para mostrar los valores
        this.valorPrevioTextElement = valorPrevioTextElement
        this.valorActualTextElement = valorActualTextElement
        this.resetDespuesIgual = false // Para saber si presionamos número después de "="
        // Inicializa la calculadora limpiando todos los valores
        this.borrarTodo()
    }

    /**
     * Limpia todos los valores de la calculadora, resetea a estado inicial
     */
    borrarTodo() {
        this.valorActual = ''      // Valor que se está ingresando actualmente
        this.valorPrevio = ''      // Valor que se usará para la operación
        this.operacion = undefined // Tipo de operación seleccionada (+, -, x, ÷)
    }

    /**
     * Elimina el último dígito del valor actual
     */
    borrar() {
        // Convierte a string y remueve el último carácter usando slice
        this.valorActual = this.valorActual.toString().slice(0, -1)
    }

    /**
     * Agrega un número (dígito) al valor actual que se está ingresando
     * @param {string} numero - El dígito o punto decimal a agregar
     */
    agregarNumero(numero) {
        // bug 1 fix: Limitar la cantidad de caracteres en pantalla
        if (this.valorActual.toString().length >= 10) return

        // bug #3 Si acabamos de presionar "=", iniciar nueva operación
        if (this.resetDespuesIgual) {
            this.valorActual = ''
            this.resetDespuesIgual = false
        }

        // Evita agregar múltiples puntos decimales
        if (numero === '.' && this.valorActual.includes('.')) return
        // Concatena el nuevo número al valor actual
        this.valorActual = this.valorActual.toString() + numero.toString()
    }

    /**
     * Selecciona la operación matemática a realizar
     * @param {string} operacion - El símbolo de la operación (+, -, x, ÷)
     */
    elejirOperacion(operacion) {
        // No hacer nada si no hay valor actual ingresado
        if (this.valorActual === '') return
        // Si ya hay un valor previo, calcular el resultado de la operación anterior
        if (this.valorPrevio !== '') {
            this.calcular()
        }
        // Almacena la operación seleccionada
        this.operacion = operacion
        // Mueve el valor actual al valor previo para la operación
        this.valorPrevio = this.valorActual
        // Limpia el valor actual para ingresar el siguiente número
        this.valorActual = ''
    }

    /**
     * Realiza el cálculo matemático según la operación seleccionada
     */
    calcular() {
        let resultado
        // Convierte los valores de string a números de punto flotante
        const valor_1 = parseFloat(this.valorPrevio)
        const valor_2 = parseFloat(this.valorActual)
        // Si algún valor no es un número válido, salir de la función
        if (isNaN(valor_1) || isNaN(valor_2)) return
        
        // Realiza el cálculo según el tipo de operación
        switch (this.operacion) {
            case '+':
                resultado = valor_1 + valor_2
                break
            case '-':
                resultado = valor_1 - valor_2
                break
            case 'x':
                resultado = valor_1 * valor_2
                break
            case '÷':
                if (valor_2 === 0) {
                    // Manejo de división por cero
                    this.valorActual = 'Error'
                    this.operacion = undefined
                    this.valorPrevio = ''
                    return
                }
                resultado = valor_1 / valor_2
                break
            default:
                return
        }
        
        // MEJORADO: Manejo de números muy grandes o muy pequeños
        if (Math.abs(resultado) > 999999999999 || Math.abs(resultado) < 0.000001) {
            this.valorActual = resultado.toExponential(3)
        } else {
            // Redondear a 8 decimales para evitar problemas de precisión
            this.valorActual = Math.round(resultado * 100000000) / 100000000
        }
        
        // Limpia la operación y el valor previo
        this.operacion = undefined
        this.valorPrevio = ''
        this.resetDespuesIgual = true // Marcar que acabamos de presionar "="
    }

    /**
     * bug #2 fix Calcula el porcentaje del valor actual
     */
    porcentaje() {
        if (this.valorActual !== '') {
            const resultado = parseFloat(this.valorActual) / 100
            this.valorActual = resultado
        }
    }

    /**
     * MEJORADO: Formatea un número para mostrarlo en pantalla
     * @param {number|string} numero - El número a formatear
     * @returns {string} - El número formateado como string
     */
    obtenerNumero(numero) {
        if (numero === '' || numero === 'Error') return numero
        
        const cadena = numero.toString()
        
        // Manejar notación científica
        if (cadena.includes('e')) {
            return cadena
        }
        
        // Separa la parte entera de la decimal
        const partes = cadena.split('.')
        let enteros = parseFloat(partes[0])
        const decimales = partes[1]
        
        let mostrarEnteros = ''
        
        // Si la parte entera no es un número válido, mostrar vacío
        if (isNaN(enteros)) {
            mostrarEnteros = ''
        } else {
            // MEJORADO: Formatea los enteros sin separadores para evitar problemas de display
            mostrarEnteros = enteros.toString()
        }

        // Si hay decimales, los agrega al número formateado
        if (decimales != null) {
            // Limitar decimales para evitar desbordamiento
            const decimalesLimitados = decimales.substring(0, 6)
            return `${mostrarEnteros}.${decimalesLimitados}`
        } else {
            return mostrarEnteros
        }
    }

    /**
     * bug #4 fix: Actualiza la pantalla de la calculadora con los valores actuales
     */
    actualizarPantalla() {
        const valorMostrar = this.obtenerNumero(this.valorActual)
        
        // NUEVO: Ajustar tamaño de fuente según longitud del número
        if (valorMostrar.length > 12) {
            this.valorActualTextElement.style.fontSize = '1.5rem'
        } else if (valorMostrar.length > 8) {
            this.valorActualTextElement.style.fontSize = '1.5rem'
        } else {
            this.valorActualTextElement.style.fontSize = '2.5rem'
        }
        
        // Muestra el valor actual formateado en el display principal
        this.valorActualTextElement.innerText = valorMostrar
        
        // Mostrar operación completa en la parte superior
        if (this.operacion != null) {
            const valorPrevioMostrar = this.obtenerNumero(this.valorPrevio)
            let operacionTexto = `${valorPrevioMostrar} ${this.operacion}`
            
            // Solo mostrar el valor actual si no está vacío
            if (this.valorActual !== '') {
                operacionTexto += ` ${valorMostrar}`
            }
            
            this.valorPrevioTextElement.innerText = operacionTexto
        } else {
            this.valorPrevioTextElement.innerText = ''
        }
    }
}

/*
 * SECCIÓN DE INICIALIZACIÓN Y CONFIGURACIÓN DEL DOM
 */

// Captura de elementos
const numeroButtons = document.querySelectorAll('[data-numero]')
const operacionButtons = document.querySelectorAll('[data-operacion]')
const igualButton = document.querySelector('[data-igual]')
const porcentajeButton = document.querySelector('[data-porcentaje]')
const borrarButton = document.querySelector('[data-borrar]')
const borrarTodoButton = document.querySelector('[data-borrar-todo]')
const valorPrevioTextElement = document.querySelector('[data-valor-previo]')
const valorActualTextElement = document.querySelector('[data-valor-actual]')

// Instancia principal de la calculadora
const calculator = new Calculadora(valorPrevioTextElement, valorActualTextElement)

/*
 * CONFIGURACIÓN DE EVENT LISTENERS
 */

// Event listeners para botones numéricos
numeroButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.agregarNumero(button.innerText)
        calculator.actualizarPantalla()
    })
})

// Event listeners para botones de operación
operacionButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.elejirOperacion(button.innerText)
        calculator.actualizarPantalla()
    })
})

// Event listener para el botón igual
igualButton.addEventListener('click', () => {
    calculator.calcular()
    calculator.actualizarPantalla()
})

// Event listener para borrar todo
borrarTodoButton.addEventListener('click', () => {
    calculator.borrarTodo()
    calculator.actualizarPantalla()
})

// Event listener para borrar último dígito
borrarButton.addEventListener('click', () => {
    calculator.borrar()
    calculator.actualizarPantalla()
})

// bug #2 fix Event listener para porcentaje
porcentajeButton.addEventListener('click', () => {
    calculator.porcentaje()
    calculator.actualizarPantalla()
})

// NUEVO: Soporte para teclado
document.addEventListener('keydown', (event) => {
    // Números del 0-9 y punto decimal
    if ((event.key >= '0' && event.key <= '9') || event.key === '.') {
        calculator.agregarNumero(event.key)
        calculator.actualizarPantalla()
    }
    
    // Operadores
    if (event.key === '+' || event.key === '-') {
        calculator.elejirOperacion(event.key)
        calculator.actualizarPantalla()
    }
    
    if (event.key === '*') {
        calculator.elejirOperacion('x')
        calculator.actualizarPantalla()
    }
    
    if (event.key === '/') {
        event.preventDefault() // Evitar búsqueda del navegador
        calculator.elejirOperacion('÷')
        calculator.actualizarPantalla()
    }
    
    // Enter o = para calcular
    if (event.key === 'Enter' || event.key === '=') {
        calculator.calcular()
        calculator.actualizarPantalla()
    }
    
    // Backspace para borrar
    if (event.key === 'Backspace') {
        calculator.borrar()
        calculator.actualizarPantalla()
    }
    
    // Escape para limpiar
    if (event.key === 'Escape') {
        calculator.borrarTodo()
        calculator.actualizarPantalla()
    }
    
    // % para porcentaje
    if (event.key === '%') {
        calculator.porcentaje()
        calculator.actualizarPantalla()
    }
})

/*Laboratorio:
1. Arreglar bug que limite los numeros en pantalla ✔
2. Funcionabilidad de boton de porcentaje ✔
3. Si lo que se presiona despues de igual es un numero entonces que borre el resultado anterior e inicie una nueva operacion ✔
4. Muestre la operacion completa en el display superior ✔
*/
