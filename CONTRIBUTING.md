# Contributing to ResQNow

Thank you for your interest in contributing to ResQNow! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Prioritize the project's mission: saving lives through better disaster response

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/resqnow.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test thoroughly
6. Commit with clear messages
7. Push to your fork
8. Create a Pull Request

## Development Setup

```bash
# Install dependencies
npm install

# Start database
docker-compose up postgres -d

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Start development server
npm run dev
```

## Coding Standards

### TypeScript
- Use TypeScript for all new code
- Avoid `any` types
- Define proper interfaces and types
- Use strict mode

### Code Style
- Follow the existing code style
- Run `npm run lint` before committing
- Use meaningful variable and function names
- Add comments for complex logic

### Components
- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use proper TypeScript types for props

### API Routes
- Validate all inputs with Zod
- Handle errors gracefully
- Return consistent response formats
- Add proper error messages

## Testing

### Before Submitting
- [ ] All existing tests pass: `npm test`
- [ ] Linting passes: `npm run lint`
- [ ] Type checking passes: `npm run typecheck`
- [ ] Manual testing completed
- [ ] No console errors

### Writing Tests
- Add tests for new features
- Test edge cases
- Test error handling
- Use descriptive test names

## Pull Request Process

1. Update documentation if needed
2. Add tests for new features
3. Ensure all tests pass
4. Update CHANGELOG.md
5. Request review from maintainers

### PR Title Format
- `feat: Add new feature`
- `fix: Fix bug description`
- `docs: Update documentation`
- `refactor: Refactor component`
- `test: Add tests`
- `chore: Update dependencies`

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] All tests pass

## Screenshots (if applicable)

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
```

## Feature Requests

Open an issue with:
- Clear description of the feature
- Use case and benefits
- Proposed implementation (optional)
- Mockups or examples (optional)

## Bug Reports

Open an issue with:
- Clear description of the bug
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots/videos
- Environment details (OS, browser, etc.)
- Console errors

## Areas for Contribution

### High Priority
- Rate limiting implementation
- Real-time updates with WebSockets
- Image upload for incidents
- SMS/Email notifications
- Advanced map clustering
- Mobile responsiveness improvements

### Medium Priority
- Advanced analytics dashboard
- Multi-language support
- Geocoding API integration
- Performance optimizations
- Accessibility improvements

### Good First Issues
- UI/UX improvements
- Documentation updates
- Test coverage
- Error message improvements
- Code refactoring

## Database Changes

When modifying the database schema:

1. Create a new migration:
```bash
npx prisma migrate dev --name description_of_change
```

2. Update seed data if needed
3. Test migration on fresh database
4. Document breaking changes

## Security

- Never commit sensitive data
- Use environment variables for secrets
- Validate all user inputs
- Sanitize outputs
- Follow OWASP guidelines
- Report security issues privately

## Documentation

- Update README.md for user-facing changes
- Update DEPLOYMENT.md for infrastructure changes
- Add JSDoc comments for complex functions
- Update API documentation
- Keep CHANGELOG.md current

## Questions?

- Open a discussion on GitHub
- Check existing issues and PRs
- Review documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

Thank you for contributing to ResQNow! 🚀
