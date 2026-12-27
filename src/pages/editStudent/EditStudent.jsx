import { useEffect, useMemo, useState } from 'react';
import { useParams } from "react-router-dom";
import { apiGet, apiPostFormData } from '../../api/api.js';
import './style/EditStudent.css';

import Header from './components/Header.jsx';
import FormField from './components/FormField.jsx';
import ImageUploader from '../utils/ImageUploader/ImageUploader.jsx';

import { ErrorState } from '../utils/GlobalPageStatus.jsx';
import { LoadingSkeleton } from './components/PageStatus.jsx';

import PersonalInfo from './formSections/PersonalInfo.jsx';
import AcademicInfo from './formSections/AcademicInfo.jsx';
import GuardianInfo from './formSections/GuardianInfo.jsx';
import AdditionalInfo from './formSections/AdditionalInfo.jsx';

const defaultFormState = {
  STUDENTS_NAME: '',
  DOB: '',
  GENDER: '',
  AADHAAR: '',
  Caste: '',
  Caste_Type: '',
  RELIGION: '',
  Height: '',
  Weight: '',
  BLOOD_GROUP: '',
  admitted_as_new: null,
  admission_session_id: '',
  admission_class_id: '', // id of admission class
  Admission_Class: '',   //name of admission class will not update in db
  class_id: '',        // id of class
  CLASS: '',          //name of class will not update in db
  ROLL: '',
  SR: '',
  ADMISSION_NO: '',
  ADMISSION_DATE: '',
  PEN: '',
  APAAR: '',
  FATHERS_NAME: '',
  FATHERS_AADHAR: '',
  FATHERS_EDUCATION: '',
  FATHERS_OCCUPATION: '',
  MOTHERS_NAME: '',
  MOTHERS_AADHAR: '',
  MOTHERS_EDUCATION: '',
  MOTHERS_OCCUPATION: '',
  PHONE: '',
  ALT_MOBILE: '',
  EMAIL: '',
  ADDRESS: '',
  PIN: '',
  Home_Distance: '',
  Previous_School_Name: '',
  Previous_School_Marks: '',
  Previous_School_Attendance: '',
  is_RTE: false,
  registration_no: '',
  account_number: '',
  ifsc: '',
  bank_name: '',
  bank_branch: '',
  account_holder: '',
  RTE_registered_year: '',
};

const normalizeAadharValue = (value) => {
  if (!value && value !== '') return '';

  const raw = String(value).trim();
  if (!raw) return '';

  // Masked value from the backend should be reshaped to the UI mask style.
  if (raw.includes('*')) {
    const digits = raw.replace(/\D/g, '').slice(-4);
    return digits ? `****-****-${digits}` : '';
  }

  // Load any plain/dashed value as digits only, then group by 4 digits.
  const digits = raw.replace(/\D/g, '').slice(0, 12);
  return digits ? digits.match(/.{1,4}/g)?.join('-') || '' : '';
};

function EditStudent() {
  const { studentID } = useParams();


  const [form, setForm] = useState(defaultFormState);
  const [isStudentLoading, setStudentLoading] = useState(true);
  const [studentError, setStudentError] = useState(null);

  const [hasOtherSessions, setHasOtherSessions] = useState(false);
  const [studentImage, setStudentImage] = useState("");
  const [originalImage, setOriginalImage] = useState("");

  const [errors, setErrors] = useState({});

  const [classes, setClasses] = useState([])
  const [sessionYears, setSessionYears] = useState([])
  const [genderOptions, setGenderOptions] = useState([])
  const [casteTypeOptions, setCasteTypeOptions] = useState([])
  const [religionOptions, setReligionOptions] = useState([])
  const [bloodGroupOptions, setBloodGroupOptions] = useState([])
  const [educationOptions, setEducationOptions] = useState([])
  const [fatherOccupationOptions, setFatherOccupationOptions] = useState([])
  const [motherOccupationOptions, setMotherOccupationOptions] = useState([])
  const [homeDistanceOptions, setHomeDistanceOptions] = useState([])
  const [requiredFields, setRequiredFields] = useState([])

  const [finalSubmitBtn, setFinalSubmitBtn] = useState(false);

  useEffect(() => {
    fetchStudentData();
  }, []);


  const fetchStudentData = async () => {

    setStudentLoading(true)
    setStudentError(null);

    try {
      const response = await apiGet(`/api/update_student/${studentID}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load admission data. Please refresh the page!");
      }

      setClasses(data.classes)
      setSessionYears(data.admission_sessions)

      setCasteTypeOptions(data.caste_type_options)
      setHomeDistanceOptions(data.home_distance_options)
      setFatherOccupationOptions(data.fathers_occupation_options)
      setMotherOccupationOptions(data.mothers_occupation_options)
      setEducationOptions(data.education_options)
      setBloodGroupOptions(data.blood_group_options)
      setReligionOptions(data.religion_options)
      setGenderOptions(data.gender_options)
      setRequiredFields(data.required_fields)

      const student = {
        ...data.student,
        AADHAAR: normalizeAadharValue(data.student.AADHAAR),
        FATHERS_AADHAR: normalizeAadharValue(data.student.FATHERS_AADHAR),
        MOTHERS_AADHAR: normalizeAadharValue(data.student.MOTHERS_AADHAR),
      };

      setForm(prev => ({
        ...prev,
        ...student,
      }));

      setStudentImage(data.student.IMAGE || "");
      setOriginalImage(data.student.IMAGE || "");
      setHasOtherSessions(data.has_other_sessions);

    } catch (error) {
      setStudentError(error.message);
      console.error("Error fetching student data:", error);
    } finally {
      setStudentLoading(false)
    }
  };

  const scrollToField = (field) => {
    requestAnimationFrame(() => {
      const element = document.getElementById(field);
      if (!element) return;

      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      element.focus({ preventScroll: true });
    });
  };

  const handleInputChange = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }));

    if (field === "is_RTE" && !value) {
      setForm(prev => ({
        ...prev,
        registration_no: "",
        account_number: "",
        ifsc: "",
        bank_name: "",
        bank_branch: "",
        account_holder: "",
        RTE_registered_year: "",
      }));
    }
  };

  const handleAadharChange = (field) => (event) => {
    const rawValue = event.target.value;

    if (!rawValue || rawValue.trim() === '') {
      setForm((prev) => ({ ...prev, [field]: '' }));
      return;
    }

    // If the field contains asterisks, we are in masked mode
    if (rawValue.includes('*')) {
      const asteriskCount = (rawValue.match(/\*/g) || []).length;
      const digits = rawValue.replace(/\D/g, '').slice(-4);

      if (asteriskCount === 0 && digits.length === 0) {
        setForm((prev) => ({ ...prev, [field]: '' }));
        return;
      }

      // Reconstruct mask: max 8 stars formatted as `****-****`, plus last digits
      const activeStars = Math.max(0, Math.min(asteriskCount, 8));
      const starPart = activeStars > 4
        ? `****-${'*'.repeat(activeStars - 4)}`
        : '*'.repeat(activeStars);

      const formatted = [starPart, digits].filter(Boolean).join('-');

      setForm((prev) => ({ ...prev, [field]: formatted }));
      return;
    }

    // Normal typing mode: extract up to 12 digits and insert hyphens every 4 digits
    const digits = rawValue.replace(/\D/g, '').slice(0, 12);
    const formatted = digits.match(/.{1,4}/g)?.join('-') || '';

    setForm((prev) => ({ ...prev, [field]: formatted }));
  };

  const runValidation = () => {
    const newErrors = {};

    requiredFields.forEach((field) => {

      if (form[field] === null || form[field] === undefined || form[field] === '') {
        newErrors[field] = 'This field is required.';
      }
    });

    if (form.PHONE && !/^\d{10}$/.test(form.PHONE)) {
      newErrors.PHONE = 'Enter a valid 10-digit mobile number.';
    }
    if (form.PIN && !/^\d{6}$/.test(form.PIN)) {
      newErrors.PIN = 'Enter a valid 6-digit PIN code.';
    }

    const firstErrorField = Object.keys(newErrors)[0];
    if (firstErrorField) {
      scrollToField(firstErrorField);
    }
    return newErrors;
  };

  const handleSubmit = async (event) => {
    
    event.preventDefault();
    setErrors({});

    console.log("Form data before validation:", form);
    

    const validationErrors = runValidation();
    console.log("Validation errors:", validationErrors);
       
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    console.log("Submitting form data:", event);

    try {
      setFinalSubmitBtn(true)

      const imageStatus = studentImage === originalImage
        ? "unchanged"
        : studentImage
          ? "changed"
          : "removed";

      const formData = new FormData();
      console.log("Submitting form data:", {
        student_id: Number(studentID),
        student_data: form,
        image_status: imageStatus,
        image_file: imageStatus === "changed" && studentImage instanceof Blob ? studentImage : null,
      });

      formData.append("student_id", Number(studentID));
      formData.append("student_data", JSON.stringify(form)); // Serialize nested object as JSON string
      formData.append("image_status", imageStatus);
      if (imageStatus === "changed" && studentImage instanceof Blob) {
        formData.append("image_file", studentImage, "student_image.jpg");
      }


      const resp = await apiPostFormData("/api/update_student", formData);
      const data = await resp.json();

      if (!resp.ok) {
        setErrors(data.errors);

        const firstField = Object.keys(data.errors)[0];
        if (firstField) {
          scrollToField(firstField);
        }

        throw new Error(Object.values(errors)[0] || "Failed to validate data.");
      }

      // Image is now the saved image
      setOriginalImage(studentImage);
      showAlert(200, data.message);

    } catch (err) {
      console.error("Error:", err);
      showAlert(404, err);
    } finally {
      setFinalSubmitBtn(false)
    }
  };

  const getClassName = (id) =>
    classes.find(c => c.id === Number(id))?.class_name ?? "";

  return (
    <div className="max-w-6xl mx-auto sm:px-6 py-4">
      <div className="relative overflow-hidden rounded-2xl mb-5 bg-gradient-to-br from-[#181818] via-[#141414] to-[#0f0f0f] border border-gray-800 shadow-xl">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,rgba(255,255,255,0.04),transparent_45%)]"></div>
        </div>
        <Header studentID={studentID} />
      </div>


      {
        isStudentLoading ? (
          <LoadingSkeleton />
        ) : studentError ? (
          <ErrorState message={studentError} onRetry={fetchStudentData} />
        ) : (

          <form id="DataForm" className="space-y-6" onSubmit={handleSubmit}>
            <PersonalInfo
              form={form}
              setForm={setForm}
              handleInputChange={handleInputChange}
              handleAadharChange={handleAadharChange}
              errors={errors}
              bloodGroupOptions={bloodGroupOptions}
              religionOptions={religionOptions}
              casteTypeOptions={casteTypeOptions}
              genderOptions={genderOptions}
              requiredFields={requiredFields}
            />

            <AcademicInfo
              form={form}
              setForm={setForm}
              classes={classes}
              studentID={studentID}
              errors={errors}
              sessionYears={sessionYears}
              hasOtherSessions={hasOtherSessions}
              handleInputChange={handleInputChange}
              getClassName={getClassName}
              requiredFields={requiredFields}

            />
            <GuardianInfo
              form={form}
              errors={errors}
              educationOptions={educationOptions}
              fatherOccupationOptions={fatherOccupationOptions}
              motherOccupationOptions={motherOccupationOptions}
              handleInputChange={handleInputChange}
              handleAadharChange={handleAadharChange}
              requiredFields={requiredFields}
            />

            <AdditionalInfo
              form={form}
              errors={errors}
              handleInputChange={handleInputChange}
              homeDistanceOptions={homeDistanceOptions}
              requiredFields={requiredFields}
            />

            <div className="section-card gradient-border rounded-2xl p-4 sm:p-6 bg-gray-900/50 backdrop-blur-sm">
              <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
                <div className="relative">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-gradient-to-br from-rose-600 to-pink-700 flex items-center justify-center shadow-lg">
                    <i className="fas fa-camera text-white text-base sm:text-xl"></i>
                  </div>
                  <div className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-rose-500 border-2 border-gray-900 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">5</span>
                  </div>
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">Profile Photo</h2>
                  <p className="text-gray-400 text-sm">Upload student's profile picture</p>
                </div>
              </div>
              <div className="max-w-lg mx-auto">
                <ImageUploader
                  image={
                    studentImage instanceof Blob
                      ? URL.createObjectURL(studentImage)
                      : typeof studentImage === "string" && studentImage.startsWith("data:image")
                        ? studentImage
                        : studentImage
                          ? `https://lh3.googleusercontent.com/d/${studentImage}`
                          : ""
                  }
                  setImage={setStudentImage}
                />
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 md:left-auto md:right-6 md:bottom-6">
              <div className="max-w-6xl mx-auto md:mx-0 px-4 sm:px-6 md:px-0">
                <div className="bg-[#161616] border-t border-gray-800 md:border md:border-gray-700 shadow-[0_-6px_20px_rgba(0,0,0,0.6)] md:shadow-2xl rounded-t-xl md:rounded-xl px-4 py-3">
                  <div className="flex flex-col items-center gap-2 md:items-stretch md:min-w-[240px]">
                    <p className="text-xs text-gray-400 text-center md:text-left leading-snug">Review all details, then submit the form to continue.</p>
                    <button
                      type="submit"
                      id="FormSubmit"
                      disabled={finalSubmitBtn}
                      className={`w-full md:w-full px-6 py-2.5 rounded-lg text-white font-semibold text-sm transition shadow-md flex items-center justify-center gap-2 
                  ${finalSubmitBtn
                          ? "bg-green-500 cursor-not-allowed opacity-80"
                          : "bg-green-600 hover:bg-green-500"
                        }`}
                    >
                      {finalSubmitBtn && (
                        <svg
                          className="animate-spin w-4 h-4"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                      )}

                      <span>
                        {finalSubmitBtn ? "Updating..." : "Update Student"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>

        )}
    </div>
  );
}

export default EditStudent;
