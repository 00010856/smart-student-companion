using FluentValidation;

namespace StudentCompanion.Application.CourseMaterials;

public class GetCourseMaterialsRequestValidator : AbstractValidator<GetCourseMaterialsRequest>
{
    public GetCourseMaterialsRequestValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty();

        RuleFor(x => x.Password)
            .NotEmpty();

        RuleFor(x => x.CourseName)
            .NotEmpty();
    }
}
