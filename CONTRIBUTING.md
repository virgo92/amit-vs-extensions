# Contributing Guide

Thank you for your interest in contributing to amit-vs-extensions!

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Follow the [Development Setup Guide](./dev/DEV_SETUP.md)
4. Create a new branch for your changes

## Development Workflow

### Code Style

- Use consistent formatting (2-space indentation)
- Follow existing code patterns in the project
- Add comments for complex logic

### Adding New Tools

1. Create a new module in `tools/` directory
2. Implement the tool class with `prepareInvocation()` and `invoke()` methods
3. Register in `src/extension.js`
4. Add configuration in `package.json`
5. Test thoroughly before submitting

### Testing

- Test changes in the Extension Development Host (F5)
- Verify with the mock HTTPS server if applicable
- Test both success and error paths

### Commit Messages

Use clear, descriptive commit messages:
```
feat: add new endpoint validation tool
fix: correct TLS certificate path handling
docs: update setup instructions
```

## Submitting Changes

1. Push your branch to GitHub
2. Create a Pull Request with a clear description
3. Address any review feedback
4. Ensure all tests pass before merging

## Code Review Guidelines

- Keep PRs focused on a single feature or fix
- Include relevant documentation updates
- Update tests if behavior changes
- Follow existing code conventions

## Questions or Issues?

- Check existing issues first
- Provide clear reproduction steps for bugs
- Include relevant logs or error messages

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
