using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudentCompanion.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SimplifyMaterial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Materials_CourseId",
                table: "Materials");

            migrationBuilder.DropIndex(
                name: "IX_Materials_Url",
                table: "Materials");

            migrationBuilder.DropColumn(
                name: "Deadline",
                table: "Materials");

            migrationBuilder.DropColumn(
                name: "IsImportant",
                table: "Materials");

            migrationBuilder.DropColumn(
                name: "Url",
                table: "Materials");

            migrationBuilder.CreateIndex(
                name: "IX_Materials_CourseId_Title",
                table: "Materials",
                columns: new[] { "CourseId", "Title" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Materials_CourseId_Title",
                table: "Materials");

            migrationBuilder.AddColumn<DateTime>(
                name: "Deadline",
                table: "Materials",
                type: "timestamp without time zone",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsImportant",
                table: "Materials",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Url",
                table: "Materials",
                type: "character varying(300)",
                maxLength: 300,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_Materials_CourseId",
                table: "Materials",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_Materials_Url",
                table: "Materials",
                column: "Url",
                unique: true);
        }
    }
}
