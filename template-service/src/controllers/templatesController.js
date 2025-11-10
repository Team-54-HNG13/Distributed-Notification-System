import { TemplateService } from '../services/templateService.js';
import { renderTemplate } from '../utils/renderTemplate.js';

export const TemplatesController = {
  async getAll(_, reply) {
    const templates = await TemplateService.getAll();
    return reply.send({
      success: true,
      data: templates,
      message: 'Templates fetched successfully',
      meta: { total: templates.length, limit: templates.length, page: 1, total_pages: 1, has_next: false, has_previous: false }
    });
  },

  async getById(req, reply) {
    const { id } = req.params;
    const template = await TemplateService.getById(id);
    if (!template) {
      return reply.code(404).send({ success: false, message: 'Template not found', meta: {} });
    }
    return reply.send({ success: true, data: template, message: 'Template fetched successfully', meta: {} });
  },

  async create(req, reply) {
    const newTemplate = await TemplateService.create(req.body);
    return reply.code(201).send({ success: true, data: newTemplate, message: 'Template created successfully', meta: {} });
  },

  async update(req, reply) {
    const { id } = req.params;
    const updated = await TemplateService.update(id, req.body);
    if (!updated) return reply.code(404).send({ success: false, message: 'Template not found', meta: {} });
    return reply.send({ success: true, data: updated, message: 'Template updated successfully', meta: {} });
  },

  async delete(req, reply) {
    const { id } = req.params;
    const deleted = await TemplateService.delete(id);
    if (!deleted) {
      return reply.code(404).send({ success: false, message: 'Template not found', meta: {} });
    }
    return reply.send({ success: true, message: 'Template deleted successfully', meta: {} });
  },

  async render(req, reply) {
    const { template_id, content, variables } = req.body;

    let templateContent = content;
    if (template_id) {
      const template = await TemplateService.getById(template_id);
      if (!template) return reply.code(404).send({ success: false, message: 'Template not found', meta: {} });
      templateContent = template.content;
    }

    if (!templateContent) {
      return reply.code(400).send({ success: false, message: 'No template content provided', meta: {} });
    }

    const rendered = renderTemplate(templateContent, variables || {});
    return reply.send({ success: true, data: { rendered }, message: 'Template rendered successfully', meta: {} });
  }
};