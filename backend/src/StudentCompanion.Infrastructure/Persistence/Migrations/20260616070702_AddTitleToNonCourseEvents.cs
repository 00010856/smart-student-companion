using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudentCompanion.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddTitleToNonCourseEvents : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Title",
                table: "Events",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Title",
                table: "Events");
        }
    }
}
