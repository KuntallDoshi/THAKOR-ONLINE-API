const { sql, getPool } = require('../config/database');
const AppError = require('../utils/app-error');
const { emptyToNull, normalizeMobile, validDate } = require('../utils/validators');

const stringFields = {
  firstName: ['FirstName', 80], middleName: ['MiddleName', 80], lastName: ['LastName', 80],
  gender: ['Gender', 20], email: ['Email', 254], village: ['Village', 120],
  streetAddress: ['StreetAddress', 250], taluka: ['Taluka', 120],
  district: ['District', 120], pincode: ['Pincode', 10], bloodGroup: ['BloodGroup', 10],
  maritalStatus: ['MaritalStatus', 30], education: ['Education', 150], occupation: ['Occupation', 120],
  designation: ['Designation', 150], vehicleType: ['VehicleType', 30], facebookUrl: ['FacebookUrl', 500],
  instagramUrl: ['InstagramUrl', 500], twitterUrl: ['TwitterUrl', 500], spouseFirstName: ['SpouseFirstName', 80],
  spouseMiddleName: ['SpouseMiddleName', 80], spouseLastName: ['SpouseLastName', 80],
  spouseOccupation: ['SpouseOccupation', 120], bio: ['Bio', 1000],
};

function addProfileInputs(request, body, photoPath) {
  for (const [jsonKey, [column, length]] of Object.entries(stringFields)) {
    request.input(column, sql.NVarChar(length), emptyToNull(body[jsonKey], length));
  }
  request.input('DateOfBirth', sql.Date, validDate(body.dateOfBirth));
  request.input('MarriageDate', sql.Date, validDate(body.marriageDate));
  request.input('SpouseMobile', sql.NVarChar(20), body.spouseMobile ? normalizeMobile(body.spouseMobile) : null);
  request.input('PhotoPath', sql.NVarChar(500), photoPath || emptyToNull(body.existingPhotoPath));
  return request;
}

const selectColumns = `u.Id AS userId, u.Name AS accountName, u.Mobile AS mobile,
  p.FirstName AS firstName, p.MiddleName AS middleName, p.LastName AS lastName,
  p.Gender AS gender, CONVERT(VARCHAR(10), p.DateOfBirth, 23) AS dateOfBirth, p.Email AS email,
  p.Village AS village, p.StreetAddress AS streetAddress, p.Taluka AS taluka,
  p.District AS district, p.Pincode AS pincode,
  p.BloodGroup AS bloodGroup, p.MaritalStatus AS maritalStatus,
  CONVERT(VARCHAR(10), p.MarriageDate, 23) AS marriageDate, p.Education AS education,
  p.Occupation AS occupation, p.Designation AS designation, p.VehicleType AS vehicleType,
  p.FacebookUrl AS facebookUrl, p.InstagramUrl AS instagramUrl, p.TwitterUrl AS twitterUrl,
  p.PhotoPath AS photoPath, p.SpouseFirstName AS spouseFirstName, p.SpouseMiddleName AS spouseMiddleName,
  p.SpouseLastName AS spouseLastName, p.SpouseMobile AS spouseMobile,
  p.SpouseOccupation AS spouseOccupation, p.Bio AS bio, p.UpdatedAt AS updatedAt`;

async function upsert(userId, body, uploadedFile) {
  if (!emptyToNull(body.firstName) || !emptyToNull(body.lastName)) {
    throw new AppError(400, 'First name and last name are required.');
  }
  const pool = await getPool();
  const request = addProfileInputs(pool.request().input('UserId', sql.Int, userId), body,
    uploadedFile ? `/uploads/${uploadedFile.filename}` : null);
  await request.query(`
    UPDATE dbo.Profiles SET
      FirstName=@FirstName, MiddleName=@MiddleName, LastName=@LastName, Gender=@Gender,
      DateOfBirth=@DateOfBirth, Email=@Email, Village=@Village, StreetAddress=@StreetAddress,
      Taluka=@Taluka, District=@District,
      Pincode=@Pincode, BloodGroup=@BloodGroup, MaritalStatus=@MaritalStatus, MarriageDate=@MarriageDate,
      Education=@Education, Occupation=@Occupation, Designation=@Designation, VehicleType=@VehicleType,
      FacebookUrl=@FacebookUrl, InstagramUrl=@InstagramUrl, TwitterUrl=@TwitterUrl,
      PhotoPath=COALESCE(@PhotoPath, PhotoPath), SpouseFirstName=@SpouseFirstName,
      SpouseMiddleName=@SpouseMiddleName, SpouseLastName=@SpouseLastName, SpouseMobile=@SpouseMobile,
      SpouseOccupation=@SpouseOccupation, Bio=@Bio, UpdatedAt=SYSUTCDATETIME()
    WHERE UserId=@UserId;
    IF @@ROWCOUNT = 0
      INSERT INTO dbo.Profiles (UserId, FirstName, MiddleName, LastName, Gender, DateOfBirth, Email,
        Village, StreetAddress, Taluka, District, Pincode, BloodGroup, MaritalStatus, MarriageDate, Education,
        Occupation, Designation, VehicleType, FacebookUrl, InstagramUrl, TwitterUrl, PhotoPath,
        SpouseFirstName, SpouseMiddleName, SpouseLastName, SpouseMobile, SpouseOccupation, Bio)
      VALUES (@UserId, @FirstName, @MiddleName, @LastName, @Gender, @DateOfBirth, @Email,
        @Village, @StreetAddress, @Taluka, @District, @Pincode, @BloodGroup, @MaritalStatus, @MarriageDate, @Education,
        @Occupation, @Designation, @VehicleType, @FacebookUrl, @InstagramUrl, @TwitterUrl, @PhotoPath,
        @SpouseFirstName, @SpouseMiddleName, @SpouseLastName, @SpouseMobile, @SpouseOccupation, @Bio);
    UPDATE dbo.Users SET Name=CONCAT(@FirstName, N' ', COALESCE(@MiddleName + N' ', N''), @LastName),
      UpdatedAt=SYSUTCDATETIME() WHERE Id=@UserId;`);
  return getById(userId);
}

async function getById(userId) {
  const pool = await getPool();
  const result = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT ${selectColumns} FROM dbo.Users u
    LEFT JOIN dbo.Profiles p ON p.UserId=u.Id WHERE u.Id=@UserId AND u.IsActive=1`);
  if (!result.recordset[0]) throw new AppError(404, 'Profile not found.');
  return result.recordset[0];
}

async function directory(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(query.pageSize) || 20));
  const pool = await getPool();
  const request = pool.request()
    .input('District', sql.NVarChar(120), emptyToNull(query.district, 120))
    .input('Taluka', sql.NVarChar(120), emptyToNull(query.taluka, 120))
    .input('Village', sql.NVarChar(120), emptyToNull(query.village, 120))
    .input('Pincode', sql.NVarChar(10), emptyToNull(query.pincode, 10))
    .input('Designation', sql.NVarChar(150), emptyToNull(query.designation, 150))
    .input('Search', sql.NVarChar(150), emptyToNull(query.search, 150))
    .input('Offset', sql.Int, (page - 1) * pageSize)
    .input('PageSize', sql.Int, pageSize);
  const where = `p.UserId IS NOT NULL
    AND (@District IS NULL OR p.District=@District)
    AND (@Taluka IS NULL OR p.Taluka=@Taluka)
    AND (@Village IS NULL OR p.Village=@Village)
    AND (@Pincode IS NULL OR p.Pincode=@Pincode)
    AND (@Designation IS NULL OR p.Designation=@Designation)
    AND (@Search IS NULL OR CONCAT(p.FirstName, N' ', p.MiddleName, N' ', p.LastName) LIKE N'%' + @Search + N'%'
      OR p.Village LIKE N'%' + @Search + N'%' OR p.Occupation LIKE N'%' + @Search + N'%')`;
  const result = await request.query(`
    SELECT ${selectColumns}, COUNT(*) OVER() AS totalCount
    FROM dbo.Users u INNER JOIN dbo.Profiles p ON p.UserId=u.Id
    WHERE ${where}
    ORDER BY p.UpdatedAt DESC OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;`);
  return { items: result.recordset, page, pageSize, total: result.recordset[0]?.totalCount || 0 };
}

async function stats() {
  const pool = await getPool();
  const result = await pool.request().query(`SELECT
    (SELECT COUNT(*) FROM dbo.Users WHERE IsActive=1) AS totalMembers,
    (SELECT COUNT(DISTINCT District) FROM dbo.Profiles WHERE District IS NOT NULL) AS districts,
    (SELECT COUNT(*) FROM dbo.Profiles WHERE CreatedAt >= DATEADD(day, -30, SYSUTCDATETIME())) AS newThisMonth`);
  return result.recordset[0];
}

module.exports = { upsert, getById, directory, stats };
