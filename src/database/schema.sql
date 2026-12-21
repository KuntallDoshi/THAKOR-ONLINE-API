IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Users (
    Id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Mobile NVARCHAR(20) NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    PreferredLanguage NVARCHAR(5) NOT NULL CONSTRAINT DF_Users_Language DEFAULT N'gu',
    IsActive BIT NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT 1,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Users_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Users_Mobile UNIQUE (Mobile)
  );
END;

IF OBJECT_ID(N'dbo.Profiles', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Profiles (
    UserId INT NOT NULL CONSTRAINT PK_Profiles PRIMARY KEY,
    FirstName NVARCHAR(80) NULL,
    MiddleName NVARCHAR(80) NULL,
    LastName NVARCHAR(80) NULL,
    Gender NVARCHAR(20) NULL,
    DateOfBirth DATE NULL,
    Email NVARCHAR(254) NULL,
    Village NVARCHAR(120) NULL,
    StreetAddress NVARCHAR(250) NULL,
    Taluka NVARCHAR(120) NULL,
    District NVARCHAR(120) NULL,
    Pincode NVARCHAR(10) NULL,
    BloodGroup NVARCHAR(10) NULL,
    MaritalStatus NVARCHAR(30) NULL,
    MarriageDate DATE NULL,
    Education NVARCHAR(150) NULL,
    Occupation NVARCHAR(120) NULL,
    Designation NVARCHAR(150) NULL,
    VehicleType NVARCHAR(30) NULL,
    FacebookUrl NVARCHAR(500) NULL,
    InstagramUrl NVARCHAR(500) NULL,
    TwitterUrl NVARCHAR(500) NULL,
    PhotoPath NVARCHAR(500) NULL,
    SpouseFirstName NVARCHAR(80) NULL,
    SpouseMiddleName NVARCHAR(80) NULL,
    SpouseLastName NVARCHAR(80) NULL,
    SpouseMobile NVARCHAR(20) NULL,
    SpouseOccupation NVARCHAR(120) NULL,
    Bio NVARCHAR(1000) NULL,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Profiles_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Profiles_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Profiles_Users FOREIGN KEY (UserId) REFERENCES dbo.Users(Id) ON DELETE CASCADE
  );
END;

IF COL_LENGTH(N'dbo.Profiles', N'StreetAddress') IS NULL
  ALTER TABLE dbo.Profiles ADD StreetAddress NVARCHAR(250) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Profiles_Location' AND object_id = OBJECT_ID(N'dbo.Profiles'))
  CREATE INDEX IX_Profiles_Location ON dbo.Profiles (District, Taluka, Pincode);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Profiles_Designation' AND object_id = OBJECT_ID(N'dbo.Profiles'))
  CREATE INDEX IX_Profiles_Designation ON dbo.Profiles (Designation);
