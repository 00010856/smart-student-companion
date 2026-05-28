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

        RuleFor(x => x.FromDate)
            .LessThan(x => x.ToDate)
            .WithMessage("From date must be before to date");

        RuleFor(x => x.ToDate)
            .LessThanOrEqualTo(DateTime.UtcNow.AddMonths(6));
    }
}
