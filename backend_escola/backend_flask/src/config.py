import os

# Configurações para upload de arquivos
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
ALLOWED_DOCUMENT_EXTENSIONS = {
    'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'csv',
    'txt', 'zip', 'rar'
}
ALLOWED_COURSE_DOCUMENT_EXTENSIONS = ALLOWED_EXTENSIONS.union(ALLOWED_DOCUMENT_EXTENSIONS)

# Função para verificar extensões permitidas
def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS 


def allowed_course_document(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_COURSE_DOCUMENT_EXTENSIONS