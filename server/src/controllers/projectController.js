import { Project } from '../models/Project.js';
import { createProjectSchema, updateProjectSchema } from '../validators/projectValidator.js';
import { generateArchitecture } from '../services/architectureService.js';
import { AppError } from '../middleware/errorHandler.js';

export async function createProject(req, res, next) {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError('Validation failed', 400, parsed.error.flatten().fieldErrors));
    }

    const { projectName, description, configuration, selectedFeatures, architecture } = parsed.data;
    const resolvedArchitecture =
      architecture && architecture.nodes?.length > 0
        ? architecture
        : generateArchitecture(configuration);

    const project = await Project.create({
      userId: req.user._id,
      projectName,
      description,
      configuration,
      selectedFeatures: selectedFeatures.length ? selectedFeatures : configuration.selectedFeatures,
      architecture: resolvedArchitecture,
    });

    res.status(201).json({
      success: true,
      data: { project },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProjects(req, res, next) {
  try {
    const projects = await Project.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    res.json({
      success: true,
      data: { projects },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user._id });
    if (!project) {
      return next(new AppError('Project not found', 404));
    }
    res.json({
      success: true,
      data: { project },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const parsed = updateProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError('Validation failed', 400, parsed.error.flatten().fieldErrors));
    }

    const project = await Project.findOne({ _id: req.params.id, userId: req.user._id });
    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    Object.assign(project, parsed.data);
    if (parsed.data.configuration) {
      project.architecture = generateArchitecture(parsed.data.configuration);
    }

    await project.save();
    res.json({
      success: true,
      data: { project },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!project) {
      return next(new AppError('Project not found', 404));
    }
    res.json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}
