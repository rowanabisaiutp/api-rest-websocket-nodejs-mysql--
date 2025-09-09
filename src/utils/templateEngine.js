const fs = require('fs').promises;
const path = require('path');

// Cargar plantilla HTML
const loadTemplate = async (templateName) => {
    try {
        const templatePath = path.join(__dirname, '..', 'templates', 'emails', `${templateName}.html`);
        const template = await fs.readFile(templatePath, 'utf8');
        return template;
    } catch (error) {
        throw new Error(`Error cargando plantilla ${templateName}: ${error.message}`);
    }
};

// Reemplazar placeholders en la plantilla
const renderTemplate = (template, data) => {
    let rendered = template;
    
    // Reemplazar todos los placeholders {{key}} con valores
    Object.keys(data).forEach(key => {
        const placeholder = new RegExp(`{{${key}}}`, 'g');
        rendered = rendered.replace(placeholder, data[key] || '');
    });
    
    return rendered;
};

// Función principal para renderizar plantillas
const renderEmailTemplate = async (templateName, data) => {
    try {
        const template = await loadTemplate(templateName);
        return renderTemplate(template, data);
    } catch (error) {
        throw new Error(`Error renderizando plantilla: ${error.message}`);
    }
};

module.exports = {
    loadTemplate,
    renderTemplate,
    renderEmailTemplate
};
