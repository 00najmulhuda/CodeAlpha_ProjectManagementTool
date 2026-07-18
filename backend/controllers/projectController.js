const ProjectModel = require('../models/projectModel');

exports.getAllProjects = (req, res) => {
  try {
    const projects = ProjectModel.findAllByUser(req.user.id);
    res.status(200).json({ success: true, projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching projects.' });
  }
};

exports.getProjectById = (req, res) => {
  try {
    const project = ProjectModel.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not have access to this project.' });
    }
    res.status(200).json({ success: true, project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching project.' });
  }
};

exports.createProject = (req, res) => {
  try {
    const { title, description } = req.body;
    const projectId = ProjectModel.create(title.trim(), description, req.user.id);
    const project = ProjectModel.findById(projectId);
    res.status(201).json({ success: true, message: 'Project created successfully.', project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error creating project.' });
  }
};

exports.updateProject = (req, res) => {
  try {
    const project = ProjectModel.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not have permission to edit this project.' });
    }

    const { title, description } = req.body;
    ProjectModel.update(req.params.id, title.trim(), description);
    const updated = ProjectModel.findById(req.params.id);
    res.status(200).json({ success: true, message: 'Project updated successfully.', project: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating project.' });
  }
};

exports.deleteProject = (req, res) => {
  try {
    const project = ProjectModel.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not have permission to delete this project.' });
    }

    ProjectModel.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Project deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting project.' });
  }
};
