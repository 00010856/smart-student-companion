namespace StudentCompanion.Application.Timetable;

using FluentValidation;

public class GetTimetableRequestValidator
    : AbstractValidator<GetTimetableRequest>
{
    public GetTimetableRequestValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty();

        RuleFor(x => x.Password)
            .NotEmpty();
    }
}
