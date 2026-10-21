using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Migrations
{
    /// <inheritdoc />
    public partial class AddSensorSerialToResource : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SensorSerial",
                table: "Resources",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "WeeklyTimeDto",
                columns: table => new
                {
                    day_number = table.Column<int>(type: "integer", nullable: false),
                    available_date = table.Column<DateOnly>(type: "date", nullable: false),
                    available_time = table.Column<TimeOnly>(type: "time without time zone", nullable: false)
                },
                constraints: table =>
                {
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WeeklyTimeDto");

            migrationBuilder.DropColumn(
                name: "SensorSerial",
                table: "Resources");
        }
    }
}
